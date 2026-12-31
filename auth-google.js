/* Google sign-in. The button only appears once the provider is enabled in Supabase. */
(() => {
    "use strict";
    const PENDING_KEY = "pdr_google_login_pending_v1";
    const MAX_PENDING_AGE_MS = 20 * 60 * 1000;
    const isGoogle = user => Boolean(user?.id && user.email && Array.isArray(user.identities) &&
        user.identities.some(i => i.provider === "google" && i.identity_data?.email_verified === true));
    const normalizedName = name => typeof name === "string" ? name.trim().slice(0,160) : "";

    function createGoogleFlow({client,referral,storage,now,redirectUri,navigate,showMessage,showCompletion,showNormal}) {
        async function lookup(userId) {
            const {data,error} = await client.from("profiles").select("user_id").eq("user_id",userId).maybeSingle();
            if (error) throw new Error("Не вдалося перевірити профіль.");
            return data;
        }
        async function finish(user, ref, name = null) {
            if (!isGoogle(user)) throw new Error("Google не підтвердив обліковий запис. Спробуй ще раз.");
            if (await lookup(user.id)) {
                storage.removeItem(PENDING_KEY);
                navigate("index.html");
                return "existing";
            }
            const fullName = normalizedName(name === null ? user.user_metadata?.full_name || user.user_metadata?.name : name);
            if (!fullName) {
                showCompletion(user,ref);
                return "needs_name";
            }
            const record = {
                user_id: user.id,
                email: user.email,
                full_name: fullName,
                role: "student",
                created_at: user.created_at || new Date(now()).toISOString(),
                teacher_ref_code: ref || null,
                paid_until: null
            };
            // Ignore only a conflicting user_id: never overwrite an existing profile or subscription.
            const {error} = await client.from("profiles").upsert(record,{onConflict:"user_id",ignoreDuplicates:true});
            if (error) throw new Error("Не вдалося створити профіль. Спробуй ще раз.");
            if (!await lookup(user.id)) throw new Error("Не вдалося підтвердити збереження профілю. Спробуй ще раз.");
            storage.removeItem(PENDING_KEY);
            navigate("index.html");
            return "new";
        }
        async function begin() {
            const {data:{session},error} = await client.auth.getSession();
            if (error) throw new Error("Не вдалося перевірити поточний сеанс.");
            if (session) {
                const {data,error} = await client.auth.getUser();
                if (error || !isGoogle(data?.user)) throw new Error("Ти вже увійшов. Спочатку вийди з акаунта, щоб увійти через Google.");
                return finish(data.user,referral());
            }
            const ref = referral();
            storage.setItem(PENDING_KEY,JSON.stringify({createdAt:now(),ref:ref||null}));
            const {error:oauthError} = await client.auth.signInWithOAuth({
                provider:"google",
                options:{redirectTo:redirectUri,scopes:"openid email profile",queryParams:{prompt:"select_account"}}
            });
            if (oauthError) {
                storage.removeItem(PENDING_KEY);
                throw new Error("Не вдалося перейти до Google. Спробуй ще раз.");
            }
            return "redirecting";
        }
        async function callback(url) {
            const query = url.searchParams;
            const fragment = new URLSearchParams(url.hash.slice(1));
            if (query.get("error") || fragment.get("error") || query.get("error_code") || fragment.get("error_code")) {
                storage.removeItem(PENDING_KEY);
                showNormal();
                showMessage("Вхід через Google скасовано або не завершено. Можеш спробувати знову.");
                return "cancelled";
            }
            let pending = null;
            try { pending = JSON.parse(storage.getItem(PENDING_KEY)); } catch (_) {}
            if (!pending || typeof pending.createdAt !== "number" || now()-pending.createdAt>MAX_PENDING_AGE_MS || now()<pending.createdAt) {
                storage.removeItem(PENDING_KEY);
                showNormal();
                showMessage("Почни вхід через Google ще раз.");
                return "no_pending";
            }
            const {data,error} = await client.auth.getUser();
            if (error || !data?.user) {
                showNormal();
                showMessage("Не вдалося завершити вхід через Google. Можеш спробувати знову.");
                return "no_user";
            }
            return finish(data.user,pending.ref);
        }
        async function complete(user,ref,name) {
            const {data,error} = await client.auth.getUser();
            if (error || data?.user?.id !== user.id) throw new Error("Сеанс змінився. Увійди через Google повторно.");
            if (!normalizedName(name)) throw new Error("Введи ПІБ.");
            return finish(data.user,ref,name);
        }
        return {begin,callback,complete};
    }

    if (typeof module !== "undefined" && module.exports) { module.exports = {createGoogleFlow,isGoogle}; return; }
    const option=document.getElementById("google-auth-option");
    const button=document.getElementById("google-auth-button");
    const form=document.getElementById("auth-main-form");
    const completion=document.getElementById("google-auth-completion");
    const title=document.getElementById("auth-title");
    const message=document.getElementById("auth-message");
    const subtitle=document.getElementById("auth-subtitle");
    const completeButton=document.getElementById("google-auth-complete-button");
    if (!option || !button || !form || !completion || !completeButton) return;
    if (new URLSearchParams(window.location.search).has("recovery") || document.querySelector(".auth-card")?.classList.contains("auth-recovery-mode")) return;
    let completionUser=null,completionRef=null;
    const showMessage=(text)=>{message.style.color="#fca5a5";message.textContent=text;};
    const showNormal=()=>{form.style.display="";completion.hidden=true;title.textContent="Вхід до акаунта";subtitle.textContent="Продовжуй підготовку там, де зупинився.";};
    const flow=createGoogleFlow({
        client:supabaseClient,
        referral:()=>typeof teacherRefCode==="string"?teacherRefCode:null,
        storage:window.sessionStorage,
        now:()=>Date.now(),
        redirectUri:new URL("auth.html?oauth=google",window.location.origin).toString(),
        navigate:path=>window.location.replace(path),
        showMessage,showNormal,
        showCompletion:(user,ref)=>{completionUser=user;completionRef=ref;form.style.display="none";completion.hidden=false;title.textContent="Завершення реєстрації";subtitle.textContent="Google підтвердив твою пошту.";document.getElementById("google-auth-full-name").focus();}
    });
    async function run(action) {
        button.disabled=true;completeButton.disabled=true;
        try { await action(); } catch(error) { showMessage(error.message||"Сталася помилка. Спробуй ще раз."); }
        finally {button.disabled=false;completeButton.disabled=false;}
    }
    // Keep the existing login and registration available if Google is not configured.
    (async () => {
        try {
            const response = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {headers:{apikey:SUPABASE_ANON_KEY}});
            if (!response.ok) return;
            const settings = await response.json();
            if (settings.external?.google === true) option.hidden=false;
        } catch (_) { /* Fail closed; the password form still works. */ }
    })();
    button.addEventListener("click",()=>run(()=>flow.begin()));
    completeButton.addEventListener("click",()=>run(()=>flow.complete(completionUser,completionRef,document.getElementById("google-auth-full-name").value)));
    const url=new URL(window.location.href);
    if (url.searchParams.get("oauth")==="google") run(()=>flow.callback(url));
})();

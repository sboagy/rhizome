import { className as u, createComponent as s, delegateEvents as e, effect as C, insert as i, memo as a, setAttribute as o, template as t } from "solid-js/web";
import { For as c, Show as l, createContext as n, createEffect as d, createResource as f, createSignal as p, onCleanup as m, onMount as h, useContext as g } from "solid-js";
import { A, Navigate as v, useNavigate as y, useSearchParams as b } from "@solidjs/router";
import { createClient as x } from "@supabase/supabase-js";
// src/auth/AuthProvider.tsx
var S = n(), r = (e) => {
	let [t, n] = p(null), [r, i] = p(null), [a, o] = p(!0), c = () => {
		let e = t();
		return e ? e.app_metadata?.is_anonymous === !0 || !e.email && (!e.identities || e.identities.length === 0) : !1;
	}, l;
	h(() => {
		e.supabaseClient.auth.getSession().then(({ data: t }) => {
			i(t.session), n(t.session?.user ?? null), o(!1), t.session?.user && e.onSignIn && e.onSignIn(t.session.user, t.session).catch(console.error);
		});
		let { data: r } = e.supabaseClient.auth.onAuthStateChange(async (r, a) => {
			let s = t();
			i(a), n(a?.user ?? null), o(!1), (r === "SIGNED_IN" || r === "TOKEN_REFRESHED" || r === "USER_UPDATED") && a?.user && !s ? e.onSignIn && await e.onSignIn(a.user, a).catch(console.error) : r === "SIGNED_OUT" && e.onSignOut && await e.onSignOut().catch(console.error);
		});
		l = () => r.subscription.unsubscribe();
	}), m(() => l?.());
	let u = {
		user: t,
		session: r,
		loading: a,
		isAnonymous: c,
		signIn: async (t, n) => {
			let { error: r } = await e.supabaseClient.auth.signInWithPassword({
				email: t,
				password: n
			});
			if (r) throw r;
		},
		signUp: async (t, n) => {
			let { error: r } = await e.supabaseClient.auth.signUp({
				email: t,
				password: n
			});
			if (r) throw r;
		},
		signInWithOAuth: async (t) => {
			let { error: n } = await e.supabaseClient.auth.signInWithOAuth({ provider: t });
			if (n) throw n;
		},
		signInAnonymously: async () => {
			if (e.overrideSignInAnonymously) {
				await e.overrideSignInAnonymously();
				return;
			}
			let { error: t } = await e.supabaseClient.auth.signInAnonymously();
			if (t) throw t;
		},
		convertAnonymousToRegistered: async (t, n) => {
			let { error: r } = await e.supabaseClient.auth.updateUser({
				email: t,
				password: n
			});
			if (r) throw r;
		},
		resetPassword: async (t, n) => {
			let r = n?.redirectTo ?? `${window.location.origin}/auth/callback`, { error: i } = await e.supabaseClient.auth.resetPasswordForEmail(t, { redirectTo: r });
			if (i) throw i;
		},
		signOut: async () => {
			let { error: t } = await e.supabaseClient.auth.signOut();
			if (t) throw t;
		},
		...e.syncState ?? {}
	};
	return s(S.Provider, {
		value: u,
		get children() {
			return e.children;
		}
	});
};
// src/auth/useAuth.ts
function w() {
	let e = g(S);
	if (!e) throw Error("useAuth() must be called inside <AuthProvider>");
	return e;
}
// src/auth/AuthPanel.tsx
var T = /*#__PURE__*/ t("<p class=\"text-red-500 text-xs\">"), E = /*#__PURE__*/ t("<div class=space-y-2><p class=\"text-sm truncate\"></p><button type=button class=\"px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60\">Sign out"), D = /*#__PURE__*/ t("<div>"), O = /*#__PURE__*/ t("<button type=button class=\"w-full px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60\">Google"), k = /*#__PURE__*/ t("<button type=button class=\"w-full px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60\">GitHub"), _ = /*#__PURE__*/ t("<div class=space-y-3><form class=\"grid gap-2\"><input class=\"rounded border border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 p-2 text-sm\"type=email placeholder=Email autocomplete=email><input class=\"rounded border border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 p-2 text-sm\"type=password placeholder=Password autocomplete=current-password><div class=\"flex gap-2\"><button type=submit class=\"px-3 py-1.5 rounded bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-60\">Sign in</button><button type=button class=\"px-3 py-1.5 rounded border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-60\">Register");
function j(e) {
	let t = w(), [n, r] = p(""), [o, c] = p(""), [d, f] = p(""), [m, h] = p(!1), g = () => e.oauthProviders ?? ["google"], A = async (e) => {
		f(""), h(!0);
		try {
			await e();
		} catch (e) {
			f(e instanceof Error ? e.message : String(e));
		} finally {
			h(!1);
		}
	}, v = (e) => {
		e.preventDefault(), A(() => t.signIn(n(), o()));
	}, y = () => A(() => t.signUp(n(), o())), b = (e) => A(() => t.signInWithOAuth(e)), x = () => A(() => t.signOut());
	return (() => {
		var f = D();
		return i(f, s(l, {
			get when() {
				return t.user;
			},
			get fallback() {
				return (() => {
					var e = _(), t = e.firstChild, a = t.firstChild, u = a.nextSibling, f = u.nextSibling.firstChild, p = f.nextSibling;
					return t.addEventListener("submit", v), a.$$input = (e) => r(e.currentTarget.value), u.$$input = (e) => c(e.currentTarget.value), p.$$click = y, i(e, s(l, {
						get when() {
							return g().includes("google");
						},
						get children() {
							var e = O();
							return e.$$click = () => b("google"), C(() => e.disabled = m()), e;
						}
					}), null), i(e, s(l, {
						get when() {
							return g().includes("github");
						},
						get children() {
							var e = k();
							return e.$$click = () => b("github"), C(() => e.disabled = m()), e;
						}
					}), null), i(e, s(l, {
						get when() {
							return d();
						},
						get children() {
							var e = T();
							return i(e, d), e;
						}
					}), null), C((e) => {
						var t = m(), n = m(), r = m(), i = m();
						return t !== e.e && (a.disabled = e.e = t), n !== e.t && (u.disabled = e.t = n), r !== e.a && (f.disabled = e.a = r), i !== e.o && (p.disabled = e.o = i), e;
					}, {
						e: void 0,
						t: void 0,
						a: void 0,
						o: void 0
					}), C(() => a.value = n()), C(() => u.value = o()), e;
				})();
			},
			get children() {
				var e = E(), n = e.firstChild, r = n.nextSibling;
				return i(n, (() => {
					var e = a(() => !!t.isAnonymous());
					return () => e() ? "Signed in anonymously" : t.user()?.email ?? t.user()?.id ?? "Signed in";
				})()), r.$$click = x, i(e, s(l, {
					get when() {
						return d();
					},
					get children() {
						var e = T();
						return i(e, d), e;
					}
				}), null), C(() => r.disabled = m()), e;
			}
		})), C(() => u(f, e.class)), f;
	})();
}
e(["click", "input"]);
// src/auth/LoginPage.tsx
var M = /*#__PURE__*/ t("<div class=\"flex items-center justify-center mb-2\">"), N = /*#__PURE__*/ t("<p class=\"text-gray-400 mt-1\">"), P = /*#__PURE__*/ t("<h2 id=reset-password-title class=\"text-xl font-bold text-gray-900 dark:text-white mb-2\">Reset Password"), F = /*#__PURE__*/ t("<p class=\"text-gray-600 dark:text-gray-400 mb-4\">Enter your email address and we'll send you a link to reset your password."), I = /*#__PURE__*/ t("<div class=\"mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md\"><p class=\"text-sm text-red-600 dark:text-red-400\">"), ee = /*#__PURE__*/ t("<form class=space-y-4><div><label for=reset-email class=\"block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1\">Email</label><input id=reset-email type=email placeholder=you@example.com class=\"w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white\"required></div><div class=\"flex gap-3\"><button type=button class=\"flex-1 py-2 px-4 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium rounded-md\">Cancel</button><button type=submit class=\"flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-md\">"), L = /*#__PURE__*/ t("<div class=\"fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4\"><div class=\"bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6\"role=dialog aria-modal=true aria-labelledby=reset-password-title>"), R = /*#__PURE__*/ t("<div class=\"mb-6 text-center\"><h2 class=\"text-xl font-bold text-gray-900 dark:text-white mb-2\">Backup Your Data</h2><p class=\"text-gray-600 dark:text-gray-400\"></p><div class=\"mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md\"><p class=\"text-sm text-blue-700 dark:text-blue-300\">✨ Your local data will be preserved and start syncing automatically"), te = /*#__PURE__*/ t("<div class=\"relative mb-3\"><div class=\"absolute inset-0 flex items-center\"><div class=\"w-full border-t border-gray-300 dark:border-gray-600\"></div></div><div class=\"relative flex justify-center text-sm\"><span class=\"px-2 bg-white dark:bg-gray-800 text-gray-500\">Run local only, as anonymous"), ne = /*#__PURE__*/ t("<div class=mb-5><button type=button data-testid=login-anonymous-button class=\"w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors\"></button><p class=\"text-xs text-gray-500 dark:text-gray-400 mt-2 text-center\">"), re = /*#__PURE__*/ t("<div class=\"relative mb-3\"><div class=\"absolute inset-0 flex items-center\"><div class=\"w-full border-t border-gray-300 dark:border-gray-600\"></div></div><div class=\"relative flex justify-center text-sm\"><span class=\"px-2 bg-white dark:bg-gray-800 text-gray-500\">Or sign up"), ie = /*#__PURE__*/ t("<div class=\"text-center mb-4\"><button type=button class=\"text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium\">"), ae = /*#__PURE__*/ t("<div><div class=\"absolute inset-0 flex items-center\"><div class=\"w-full border-t border-gray-300 dark:border-gray-600\"></div></div><div class=\"relative flex justify-center text-sm\"><span class=\"px-2 bg-white dark:bg-gray-800 text-gray-500\">"), oe = /*#__PURE__*/ t("<svg class=\"w-5 h-5\"width=20 height=20 fill=none stroke=currentColor viewBox=\"0 0 24 24\"aria-hidden=true><path stroke-linecap=round stroke-linejoin=round stroke-width=2 d=\"M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21\">"), se = /*#__PURE__*/ t("<div class=\"flex justify-end\"><button type=button class=\"text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium\">Forgot password?"), ce = /*#__PURE__*/ t("<div class=\"min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4\"><div class=\"mb-6 text-center\"><h1 class=\"text-3xl font-bold text-white\"></h1></div><div class=\"w-full max-w-md p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg\"><form class=\"space-y-4 mb-5\"><div><label for=login-email class=\"block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1\">Email</label><input id=login-email data-testid=login-email-input type=email placeholder=you@example.com class=\"w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white\"required></div><div><label for=login-password class=\"block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1\">Password</label><div class=relative><input id=login-password data-testid=login-password-input placeholder=•••••••• class=\"w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white\"required minlength=6><button type=button class=\"absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none\"></button></div></div><button type=submit data-testid=login-submit-button class=\"w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors\"></button></form><div class=\"relative mb-5\"><div class=\"absolute inset-0 flex items-center\"><div class=\"w-full border-t border-gray-300 dark:border-gray-600\"></div></div><div class=\"relative flex justify-center text-sm\"><span class=\"px-2 bg-white dark:bg-gray-800 text-gray-500\">Or sign in with social authentication</span></div></div><div class=\"space-y-3 mb-4\"><button type=button class=\"w-full flex items-center justify-center gap-3 py-2 px-4 bg-white hover:bg-gray-50 dark:bg-gray-700 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed\"><svg class=\"w-5 h-5\"width=20 height=20 viewBox=\"0 0 24 24\"aria-hidden=true><path fill=currentColor d=\"M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z\"></path><path fill=currentColor d=\"M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z\"></path><path fill=currentColor d=\"M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z\"></path><path fill=currentColor d=\"M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z\"></path></svg><span>Continue with Google</span></button><button type=button class=\"w-full flex items-center justify-center gap-3 py-2 px-4 bg-gray-900 hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed\"><svg class=\"w-5 h-5\"width=20 height=20 fill=currentColor viewBox=\"0 0 24 24\"aria-hidden=true><path d=\"M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z\"></path></svg><span>Continue with GitHub</span></button></div><div class=\"flex items-center justify-center gap-4 text-xs text-gray-500 dark:text-gray-400\"><span aria-hidden=true>•"), le = /*#__PURE__*/ t("<div class=text-center><div class=\"text-green-500 text-5xl mb-4\">✓</div><h2 class=\"text-xl font-bold text-gray-900 dark:text-white mb-2\">Check Your Email</h2><p class=\"text-gray-600 dark:text-gray-400 mb-6\">We've sent password reset instructions to <strong></strong></p><button type=button class=\"w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md\">Close"), ue = /*#__PURE__*/ t("<span>Loading..."), de = /*#__PURE__*/ t("<span class=underline>Sign in"), et = /*#__PURE__*/ t("<span class=underline>Sign up"), tt = /*#__PURE__*/ t("<svg class=\"w-5 h-5\"width=20 height=20 fill=none stroke=currentColor viewBox=\"0 0 24 24\"aria-hidden=true><path stroke-linecap=round stroke-linejoin=round stroke-width=2 d=\"M15 12a3 3 0 11-6 0 3 3 0 016 0z\"></path><path stroke-linecap=round stroke-linejoin=round stroke-width=2 d=\"M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z\">"), z = (e) => {
	let { signIn: t, signUp: n, signInWithOAuth: r, signInAnonymously: c, convertAnonymousToRegistered: f, resetPassword: m, isAnonymous: h, loading: g } = w(), [v] = b(), x = y(), S = () => v.convert === "true" && h(), [T, E] = p(!1), [D, O] = p(""), [k, _] = p(""), [j, z] = p(null), [B, V] = p(!1), [H, U] = p(!1), [W, G] = p(!1), [K, q] = p(""), [J, Y] = p(!1);
	d(() => {
		if (S()) {
			E(!0);
			return;
		}
		let e = v.mode === "signup" || v.signup === "true";
		E(e);
	});
	let X = async () => {
		z(null), V(!0);
		try {
			await c(), x("/");
		} catch (e) {
			z(e instanceof Error ? e.message : "Failed to sign in anonymously");
		} finally {
			V(!1);
		}
	}, Z = async (e) => {
		e.preventDefault(), z(null), V(!0);
		try {
			let e = D().trim(), r = k().trim();
			if (!e || !r) {
				z("Email and password are required");
				return;
			}
			if (r.length < 6) {
				z("Password must be at least 6 characters");
				return;
			}
			T() ? S() ? await f(e, r) : await n(e, r) : await t(e, r), x("/");
		} catch (e) {
			z(e instanceof Error ? e.message : "Authentication failed");
		} finally {
			V(!1);
		}
	}, Q = async (e) => {
		z(null), V(!0);
		try {
			await r(e);
		} catch (e) {
			z(e instanceof Error ? e.message : "OAuth sign-in failed"), V(!1);
		}
	}, nt = (e) => {
		e.preventDefault();
		let t = !T();
		E(t), z(null), _(""), S() || x(t ? "/login?mode=signup" : "/login", { replace: !1 });
	}, rt = async (e) => {
		e.preventDefault(), z(null), V(!0);
		try {
			let e = K().trim();
			if (!e) {
				z("Email is required");
				return;
			}
			await m(e), Y(!0);
		} catch (e) {
			z(e instanceof Error ? e.message : "Failed to send reset email");
		} finally {
			V(!1);
		}
	}, $ = () => e.anonDescription ?? `Try ${e.appName} without an account. Your data will only be stored on this device and won't sync to other devices.`, it = () => e.backupDescription ?? "Create an account to save and sync your data across devices";
	return (() => {
		var t = ce(), n = t.firstChild, r = n.firstChild, c = n.nextSibling, d = c.firstChild, f = d.firstChild, p = f.firstChild.nextSibling, m = f.nextSibling, h = m.firstChild.nextSibling.firstChild, v = h.nextSibling, y = m.nextSibling, b = d.nextSibling.nextSibling, x = b.firstChild, w = x.nextSibling, E = b.nextSibling, V = E.firstChild;
		return i(n, s(l, {
			get when() {
				return e.appLogo;
			},
			get children() {
				var t = M();
				return i(t, () => e.appLogo), t;
			}
		}), r), i(r, () => e.appName), i(n, s(l, {
			get when() {
				return e.appTagline;
			},
			get children() {
				var t = N();
				return i(t, () => e.appTagline), t;
			}
		}), null), i(t, s(l, {
			get when() {
				return W();
			},
			get children() {
				var e = L(), t = e.firstChild;
				return t.$$keydown = (e) => {
					e.key === "Escape" && (G(!1), Y(!1), z(null), q("")), e.stopPropagation();
				}, t.$$click = (e) => e.stopPropagation(), i(t, s(l, {
					get when() {
						return !J();
					},
					get fallback() {
						return (() => {
							var e = le(), t = e.firstChild.nextSibling.nextSibling, n = t.firstChild.nextSibling, r = t.nextSibling;
							return i(n, K), r.$$click = () => {
								G(!1), Y(!1), q("");
							}, e;
						})();
					},
					get children() {
						return [
							P(),
							F(),
							s(l, {
								get when() {
									return j();
								},
								get children() {
									var e = I(), t = e.firstChild;
									return i(t, j), e;
								}
							}),
							(() => {
								var e = ee(), t = e.firstChild, n = t.firstChild.nextSibling, r = t.nextSibling.firstChild, a = r.nextSibling;
								return e.addEventListener("submit", rt), n.$$input = (e) => q(e.currentTarget.value), r.$$click = () => {
									G(!1), z(null), q("");
								}, i(a, () => B() ? "Sending..." : "Send Reset Link"), C((e) => {
									var t = B(), r = B();
									return t !== e.e && (n.disabled = e.e = t), r !== e.t && (a.disabled = e.t = r), e;
								}, {
									e: void 0,
									t: void 0
								}), C(() => n.value = K()), e;
							})()
						];
					}
				})), e;
			}
		}), c), i(c, s(l, {
			get when() {
				return S();
			},
			get children() {
				var e = R(), t = e.firstChild.nextSibling;
				return i(t, it), e;
			}
		}), d), i(c, s(l, {
			get when() {
				return !S();
			},
			get children() {
				return [
					s(l, {
						get when() {
							return !T();
						},
						get children() {
							return [
								te(),
								(() => {
									var e = ne(), t = e.firstChild, n = t.nextSibling;
									return t.$$click = X, i(t, s(l, {
										get when() {
											return a(() => !B())() && !g();
										},
										get fallback() {
											return ue();
										},
										children: "Use on this Device Only"
									})), i(n, $), C(() => t.disabled = B() || g()), e;
								})(),
								re()
							];
						}
					}),
					(() => {
						var e = ie(), t = e.firstChild;
						return t.$$click = nt, i(t, (() => {
							var e = a(() => !!T());
							return () => e() ? [
								"Already have an account?",
								" ",
								de()
							] : ["Don't have an account? ", et()];
						})()), e;
					})(),
					(() => {
						var e = ae(), t = e.firstChild.nextSibling.firstChild;
						return i(t, () => T() ? "Sign up with email" : "Or sign in with password"), C(() => u(e, `relative ${T() ? "mb-4" : "mb-5"}`)), e;
					})()
				];
			}
		}), d), i(c, s(l, {
			get when() {
				return j();
			},
			get children() {
				var e = I(), t = e.firstChild;
				return i(t, j), e;
			}
		}), d), d.addEventListener("submit", Z), p.$$input = (e) => O(e.currentTarget.value), h.$$input = (e) => _(e.currentTarget.value), v.$$click = () => U(!H()), i(v, s(l, {
			get when() {
				return H();
			},
			get fallback() {
				return tt();
			},
			get children() {
				return oe();
			}
		})), i(d, s(l, {
			get when() {
				return !T();
			},
			get children() {
				var e = se(), t = e.firstChild;
				return t.$$click = () => G(!0), e;
			}
		}), y), i(y, s(l, {
			get when() {
				return a(() => !B())() && !g();
			},
			get fallback() {
				return ue();
			},
			get children() {
				return T() ? "Create Account" : "Sign In";
			}
		})), x.$$click = () => Q("google"), w.$$click = () => Q("github"), i(E, s(A, {
			class: "hover:underline",
			href: "/privacy",
			children: "Privacy Policy"
		}), V), i(E, s(A, {
			class: "hover:underline",
			href: "/terms",
			children: "Terms of Service"
		}), null), C((e) => {
			var t = B() || g(), n = H() ? "text" : "password", r = T() ? "new-password" : "current-password", i = B() || g(), a = H() ? "Hide password" : "Show password", s = B() || g(), c = B() || g(), l = B() || g();
			return t !== e.e && (p.disabled = e.e = t), n !== e.t && o(h, "type", e.t = n), r !== e.a && o(h, "autocomplete", e.a = r), i !== e.o && (h.disabled = e.o = i), a !== e.i && o(v, "aria-label", e.i = a), s !== e.n && (y.disabled = e.n = s), c !== e.s && (x.disabled = e.s = c), l !== e.h && (w.disabled = e.h = l), e;
		}, {
			e: void 0,
			t: void 0,
			a: void 0,
			o: void 0,
			i: void 0,
			n: void 0,
			s: void 0,
			h: void 0
		}), C(() => p.value = D()), C(() => h.value = k()), t;
	})();
};
e([
	"click",
	"keydown",
	"input"
]);
// src/auth/ProtectedRoute.tsx
var B = /*#__PURE__*/ t("<div class=\"flex items-center justify-center min-h-screen\"><div class=text-center><svg class=\"animate-spin h-12 w-12 mx-auto text-blue-600\"viewBox=\"0 0 24 24\"aria-hidden=true><circle class=opacity-25 cx=12 cy=12 r=10 stroke=currentColor stroke-width=4 fill=none></circle><path class=opacity-75 fill=currentColor d=\"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z\"></path></svg><p class=\"mt-4 text-gray-600 dark:text-gray-400\">Loading..."), V = (e) => {
	let { user: t, loading: n } = w();
	return s(l, {
		get when() {
			return !n();
		},
		get fallback() {
			return B();
		},
		get children() {
			return s(l, {
				get when() {
					return t();
				},
				get fallback() {
					return s(v, { get href() {
						return e.redirectTo ?? "/login";
					} });
				},
				get children() {
					return e.children;
				}
			});
		}
	});
};
// src/supabase/client.ts
function H(e) {
	return x(e.url, e.anonKey, { auth: {
		autoRefreshToken: !0,
		persistSession: !0,
		detectSessionInUrl: !0,
		storageKey: e.storageKey
	} });
}
// src/sync/DatabaseBrowser.tsx
var U = /*#__PURE__*/ t("<div class=space-y-0.5>"), W = /*#__PURE__*/ t("<p class=\"text-xs text-gray-500 dark:text-gray-400 break-words\">"), G = /*#__PURE__*/ t("<span class=\"text-xs text-gray-400 dark:text-gray-500\">ms"), K = /*#__PURE__*/ t("<div class=\"flex-shrink-0 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3 text-sm text-red-700 dark:text-red-300\"><strong>Error:</strong> "), q = /*#__PURE__*/ t("<div class=\"fixed inset-0 flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100\"><div class=\"px-6 py-4 flex-shrink-0 border-b border-gray-200 dark:border-gray-700\"><h1 class=\"text-2xl font-bold\">SQLite WASM Database Browser</h1><p class=\"text-sm text-gray-600 dark:text-gray-400 mt-1\">💡 Each browser tab has its own database copy. After making changes elsewhere, <button type=button class=\"text-blue-600 dark:text-blue-400 hover:underline\">refresh this page</button> to see the latest data from IndexedDB.</p></div><div class=\"flex-1 flex overflow-hidden\"><div class=\"w-64 flex flex-col gap-4 p-4 overflow-y-auto border-r border-gray-200 dark:border-gray-700 flex-shrink-0\"><div class=\"bg-gray-50 dark:bg-gray-800 rounded-lg p-3\"><h2 class=\"text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2\">Tables</h2></div><div class=\"bg-gray-50 dark:bg-gray-800 rounded-lg p-3 flex-1\"><h2 class=\"text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2\">Preset Queries</h2><div class=space-y-0.5></div><div class=\"mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2\"><button type=button class=\"w-full px-3 py-2 text-sm rounded bg-amber-100 dark:bg-amber-900/20 hover:bg-amber-200 dark:hover:bg-amber-900/30 text-amber-900 dark:text-amber-300 font-medium transition-colors\">🔄 Retry Failed Sync Items</button></div></div></div><div class=\"flex-1 flex flex-col gap-4 p-4 overflow-hidden\"><div class=\"bg-gray-50 dark:bg-gray-800 rounded-lg p-4 flex-shrink-0\"><h2 class=\"text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2\">SQL Query</h2><textarea class=\"w-full h-28 px-3 py-2 text-sm font-mono border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500\"placeholder=\"Enter SQL query…\"></textarea><div class=\"mt-2 flex items-center gap-3\"><button type=button class=\"px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-colors\">▶ Execute</button><span class=\"ml-auto text-xs text-gray-400 dark:text-gray-500\">Ctrl+Enter to run"), J = /*#__PURE__*/ t("<p class=\"text-sm text-gray-400\">Loading…"), Y = /*#__PURE__*/ t("<button type=button class=\"w-full text-left px-2 py-1.5 text-sm rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300\">📋 "), X = /*#__PURE__*/ t("<button type=button class=\"w-full text-left px-2 py-1.5 text-sm rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300\">⚡ "), Z = /*#__PURE__*/ t("<div class=overflow-auto><table class=\"w-full text-xs border-collapse\"><thead><tr class=\"bg-gray-200 dark:bg-gray-700 sticky top-0\"></tr></thead><tbody>"), Q = /*#__PURE__*/ t("<div class=\"flex-1 overflow-auto bg-gray-50 dark:bg-gray-800 rounded-lg p-4\"><h2 class=\"text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2\">Results — <!> row"), nt = /*#__PURE__*/ t("<p class=\"text-sm text-gray-500 dark:text-gray-400\">Query executed successfully (no rows returned)."), rt = /*#__PURE__*/ t("<th class=\"text-left p-2 border border-gray-300 dark:border-gray-600 font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap\">"), $ = /*#__PURE__*/ t("<tr>"), it = /*#__PURE__*/ t("<td class=\"p-2 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 max-w-xs truncate\">"), at = /*#__PURE__*/ t("<span class=\"text-gray-400 italic\">NULL"), ot = [
	{
		name: "List Tables",
		sql: "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
	},
	{
		name: "Sync Queue (All)",
		sql: "SELECT id, table_name, row_id, operation, status, attempts, changed_at, last_error FROM sync_push_queue ORDER BY changed_at DESC LIMIT 50;"
	},
	{
		name: "Sync Queue (Pending)",
		sql: "SELECT id, table_name, row_id, operation, status, attempts, changed_at FROM sync_push_queue WHERE status = 'pending' ORDER BY changed_at;"
	},
	{
		name: "Sync Queue (Failed)",
		sql: "SELECT id, table_name, row_id, operation, status, attempts, last_error, changed_at FROM sync_push_queue WHERE status = 'failed' ORDER BY changed_at DESC;"
	}
], st = (e) => {
	let { localDb: t } = w(), [n, r] = p("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"), [d, m] = p(null), [h, g] = p(null), [A, v] = p(0), [y, b] = p(null), [x] = f(t, async (e) => e ? (await e.all("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")).map((e) => e.name) : []), S = async () => {
		g(null), m(null), b(null);
		let e = t?.();
		if (!e) g("Database not initialized. Please sign in first.");
		else try {
			let t = performance.now(), r = await e.all(n());
			if (v(performance.now() - t), r.length === 0) {
				m({
					columns: [],
					rows: []
				});
				return;
			}
			m({
				columns: Object.keys(r[0]),
				rows: r
			});
		} catch (e) {
			g(e instanceof Error ? e.message : String(e));
		}
	}, T = (e) => {
		r(`SELECT * FROM ${e} LIMIT 100;`), setTimeout(() => S(), 0);
	}, E = async () => {
		b(null);
		let e = t?.();
		if (!e) b("Database not initialized.");
		else try {
			await e.all("UPDATE sync_push_queue SET status = 'pending', attempts = 0, last_error = NULL WHERE status = 'failed'"), b("Reset failed sync items for retry."), n().toLowerCase().includes("sync_push_queue") && S();
		} catch (e) {
			b(`Error: ${e instanceof Error ? e.message : String(e)}`);
		}
	};
	return (() => {
		var t = q(), f = t.firstChild, p = f.firstChild.nextSibling.firstChild.nextSibling, m = f.nextSibling.firstChild, g = m.firstChild;
		g.firstChild;
		var v = g.nextSibling.firstChild.nextSibling, b = v.nextSibling, w = b.firstChild, D = m.nextSibling, O = D.firstChild.firstChild.nextSibling, k = O.nextSibling, _ = k.firstChild, j = _.nextSibling;
		return p.$$click = () => window.location.reload(), i(g, s(l, {
			get when() {
				return !x.loading;
			},
			get fallback() {
				return J();
			},
			get children() {
				var e = U();
				return i(e, s(c, {
					get each() {
						return x();
					},
					children: (e) => (() => {
						var t = Y();
						return t.firstChild, t.$$click = () => T(e), i(t, e, null), t;
					})()
				})), e;
			}
		}), null), i(v, s(c, {
			get each() {
				return [...ot, ...e.presetQueries ?? []];
			},
			children: (e) => (() => {
				var t = X();
				return t.firstChild, t.$$click = () => r(e.sql), i(t, () => e.name, null), t;
			})()
		})), w.$$click = E, i(b, s(l, {
			get when() {
				return y();
			},
			get children() {
				var e = W();
				return i(e, y), e;
			}
		}), null), O.$$keydown = (e) => {
			(e.ctrlKey || e.metaKey) && e.key === "Enter" && (e.preventDefault(), S());
		}, O.$$input = (e) => r(e.currentTarget.value), o(O, "spellcheck", !1), _.$$click = S, i(k, s(l, {
			get when() {
				return a(() => !!d())() && A() > 0;
			},
			get children() {
				var e = G(), t = e.firstChild;
				return i(e, () => A().toFixed(2), t), e;
			}
		}), j), i(D, s(l, {
			get when() {
				return h();
			},
			get children() {
				var e = K();
				return e.firstChild.nextSibling, i(e, h, null), e;
			}
		}), null), i(D, s(l, {
			get when() {
				return d();
			},
			children: (e) => (() => {
				var t = Q(), n = t.firstChild, r = n.firstChild.nextSibling;
				return r.nextSibling, i(n, () => e().rows.length, r), i(n, () => e().rows.length === 1 ? "" : "s", null), i(t, s(l, {
					get when() {
						return e().columns.length > 0;
					},
					get fallback() {
						return nt();
					},
					get children() {
						var t = Z(), n = t.firstChild.firstChild, r = n.firstChild, o = n.nextSibling;
						return i(r, s(c, {
							get each() {
								return e().columns;
							},
							children: (e) => (() => {
								var t = rt();
								return i(t, e), t;
							})()
						})), i(o, s(c, {
							get each() {
								return e().rows;
							},
							children: (t, n) => (() => {
								var r = $();
								return i(r, s(c, {
									get each() {
										return e().columns;
									},
									children: (e) => (() => {
										var n = it();
										return i(n, (() => {
											var n = a(() => t[e] === null);
											return () => n() ? at() : String(t[e]);
										})()), n;
									})()
								})), C(() => u(r, n() % 2 == 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800")), r;
							})()
						})), t;
					}
				}), null), t;
			})()
		}), null), C(() => O.value = n()), t;
	})();
};
e([
	"click",
	"input",
	"keydown"
]);
// src/sync/DbStatusDropdown.tsx
var ct = /*#__PURE__*/ t("<span class=\"text-green-500 text-xs font-bold\">✓"), lt = /*#__PURE__*/ t("<span class=\"text-green-500 text-sm\">✓"), ut = /*#__PURE__*/ t("<button type=button class=\"w-full px-4 py-2 text-left text-sm text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors flex items-center gap-2 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed\"><svg xmlns=http://www.w3.org/2000/svg class=\"w-4 h-4\"width=16 height=16 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4\"></path><polyline points=\"17 8 12 3 7 8\"></polyline><line x1=12 y1=3 x2=12 y2=15>"), dt = /*#__PURE__*/ t("<div class=\"rounded-md bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-3 space-y-2\"><p class=\"text-xs text-yellow-800 dark:text-yellow-300\"> delete operation(s) queued. Upload without deletions, or allow all?</p><div class=\"flex gap-2 flex-wrap\"><button type=button class=\"px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300\">Cancel</button><button type=button class=\"px-2 py-1 text-xs rounded bg-green-600 text-white hover:bg-green-700\">Upload (no deletes)</button><button type=button class=\"px-2 py-1 text-xs rounded bg-red-600 text-white hover:bg-red-700\">Allow deletes"), en = /*#__PURE__*/ t("<div class=\"px-4 py-2 border-t border-gray-200 dark:border-gray-700\">"), tn = /*#__PURE__*/ t("<div class=\"px-4 py-2 border-t border-gray-200 dark:border-gray-700\"><button type=button class=\"w-full px-4 py-2 text-left text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-center gap-2 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed\"><svg xmlns=http://www.w3.org/2000/svg class=\"w-4 h-4\"width=16 height=16 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4\"></path><polyline points=\"7 10 12 15 17 10\"></polyline><line x1=12 y1=15 x2=12 y2=3>"), nn = /*#__PURE__*/ t("<div class=\"absolute bottom-full left-0 right-0 mb-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50\"><div class=py-2><div class=\"px-4 py-3 border-b border-gray-200 dark:border-gray-700\"><h3 class=\"text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3\">Database Status</h3><div class=space-y-2><div class=\"flex items-start gap-2\"><div class=flex-1><div class=\"text-sm font-medium text-gray-900 dark:text-gray-100\">Local Database</div><div class=\"text-xs text-gray-500 dark:text-gray-400\"></div></div></div><div class=\"flex items-start gap-2\"><div class=flex-1><div class=\"text-sm font-medium text-gray-900 dark:text-gray-100\"></div><div class=\"text-xs text-gray-500 dark:text-gray-400\"></div></div></div><div class=\"flex items-start gap-2\"><span></span><div class=flex-1><div class=\"text-sm font-medium text-gray-900 dark:text-gray-100\">Network</div><div class=\"text-xs text-gray-500 dark:text-gray-400\"></div></div></div></div></div><div class=\"px-4 py-2 border-t border-gray-200 dark:border-gray-700\"><a class=\"w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 rounded-md\"><svg xmlns=http://www.w3.org/2000/svg class=\"w-4 h-4\"width=16 height=16 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d=\"M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z\"></path></svg>Database Browser"), rn = /*#__PURE__*/ t("<div class=\"fixed inset-0 z-40\"aria-hidden=true>"), an = /*#__PURE__*/ t("<div class=relative><button type=button data-testid=db-status-trigger class=\"w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors\"aria-label=\"Database and sync status\"><svg xmlns=http://www.w3.org/2000/svg class=\"w-5 h-5 flex-shrink-0\"width=20 height=20 viewBox=\"0 0 24 24\"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><ellipse cx=12 cy=5 rx=9 ry=3></ellipse><path d=\"M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5\"></path><path d=\"M3 12c0 1.66 4 3 9 3s9-1.34 9-3\"></path></svg><span data-testid=db-status-text class=\"flex-1 text-left\">"), on = /*#__PURE__*/ t("<span class=\"text-yellow-500 text-xs\">⚠️"), sn = /*#__PURE__*/ t("<span class=\"text-yellow-500 text-sm\">⏳"), cn = /*#__PURE__*/ t("<span class=\"text-yellow-500 text-sm\">"), ln = /*#__PURE__*/ t("<div class=\"mt-1 text-xs text-gray-400 dark:text-gray-500\"><span class=\"font-medium text-gray-600 dark:text-gray-300\">Last Sync:</span> <!> (<!> ago, <!>)"), un = /*#__PURE__*/ t("<span class=\"ml-auto text-xs text-gray-400 dark:text-gray-500\">(Offline)");
function dn(e) {
	let t = Date.now() - new Date(e).getTime(), n = Math.floor(t / 6e4);
	if (n < 1) return "just now";
	if (n === 1) return "1 min";
	if (n < 60) return `${n} mins`;
	let r = Math.floor(n / 60);
	return r === 1 ? "1 hour" : r < 24 ? `${r} hours` : `${Math.floor(r / 24)}d`;
}
var er = (e) => {
	let { localDb: t, isAnonymous: n, forceSyncDown: r, forceSyncUp: c, lastSyncTimestamp: f, lastSyncMode: h } = w(), [g, A] = p(typeof navigator < "u" ? navigator.onLine : !0), [v, y] = p(0), [b, x] = p(!1), [S, T] = p(!1), [E, D] = p(!1), [O, k] = p(0), [_, j] = p(!1);
	d(() => {
		let e = () => A(!0), t = () => A(!1);
		window.addEventListener("online", e), window.addEventListener("offline", t), m(() => {
			window.removeEventListener("online", e), window.removeEventListener("offline", t);
		});
	}), d(() => {
		let e = t?.();
		if (!e || n()) {
			y(0);
			return;
		}
		let r = async () => {
			try {
				let t = await e.all("SELECT COUNT(*) as count FROM sync_push_queue WHERE status IN ('pending','in_progress')");
				y(Number(t[0]?.count ?? 0));
			} catch {
				y(0);
			}
		};
		r();
		let i = setInterval(r, 5e3);
		m(() => clearInterval(i));
	});
	let M = () => n() ? "Local Only" : !g() && v() > 0 ? `Offline – ${v()} pending` : g() ? v() > 0 ? `Syncing ${v()}` : "Synced" : "Offline", N = async () => {
		let e = t?.();
		if (!e) return 0;
		try {
			let t = await e.all("SELECT COUNT(*) as count FROM sync_push_queue WHERE status IN ('pending','in_progress') AND lower(operation) = 'delete'");
			return Number(t[0]?.count ?? 0);
		} catch {
			return 0;
		}
	}, P = async (e) => {
		if (c) {
			T(!0);
			try {
				await c(e);
			} catch (e) {
				console.error("[DbStatusDropdown] Force sync up failed:", e);
			} finally {
				T(!1), x(!1);
			}
		}
	}, F = async () => {
		let e = await N();
		k(e), e > 0 ? j(!0) : await P();
	}, I = async () => {
		if (r) {
			D(!0);
			try {
				await r({ full: !0 });
			} catch (e) {
				console.error("[DbStatusDropdown] Force sync down failed:", e);
			} finally {
				D(!1), x(!1);
			}
		}
	};
	return (() => {
		var d = an(), p = d.firstChild, m = p.firstChild.nextSibling;
		return p.$$click = () => x(!b()), i(m, M), i(p, s(l, {
			get when() {
				return a(() => !!g())() && v() === 0;
			},
			get fallback() {
				return on();
			},
			get children() {
				return ct();
			}
		}), null), i(d, s(l, {
			get when() {
				return b();
			},
			get children() {
				return [(() => {
					var d = nn(), p = d.firstChild, m = p.firstChild, A = m.firstChild.nextSibling.firstChild, y = A.firstChild, b = y.firstChild.nextSibling, w = A.nextSibling, T = w.firstChild, D = T.firstChild, k = D.nextSibling, N = w.nextSibling.firstChild, ee = N.nextSibling.firstChild.nextSibling, L = m.nextSibling, R = L.firstChild;
					return i(A, s(l, {
						get when() {
							return t?.();
						},
						get fallback() {
							return sn();
						},
						get children() {
							return lt();
						}
					}), y), i(b, () => t?.() ? "Initialized and ready" : "Initializing…"), i(w, s(l, {
						get when() {
							return a(() => !!g())() && v() === 0;
						},
						get fallback() {
							return (() => {
								var e = cn();
								return i(e, () => g() ? "🔄" : "⚠️"), e;
							})();
						},
						get children() {
							return lt();
						}
					}), T), i(D, M), i(k, () => n() && "Data stored on this device only", null), i(k, () => !n() && !g() && "Changes will sync when reconnected", null), i(k, () => !n() && g() && v() === 0 && "All changes synced to Supabase", null), i(k, (() => {
						var e = a(() => !!(!n() && g() && v() > 0));
						return () => e() && `${v()} change${v() === 1 ? "" : "s"} syncing…`;
					})(), null), i(T, s(l, {
						get when() {
							return f?.();
						},
						children: (e) => (() => {
							var t = ln(), n = t.firstChild.nextSibling.nextSibling, r = n.nextSibling.nextSibling, a = r.nextSibling.nextSibling;
							return a.nextSibling, i(t, () => new Date(e()).toLocaleString(), n), i(t, () => dn(e()), r), i(t, () => h?.() ?? "n/a", a), t;
						})()
					}), null), i(N, () => g() ? "🌐" : "📴"), i(ee, () => g() ? "Online" : "Offline"), i(p, s(l, {
						when: c,
						get children() {
							var e = en();
							return i(e, s(l, {
								get when() {
									return !_();
								},
								get children() {
									var e = ut();
									return e.firstChild, e.$$click = F, i(e, () => S() ? "Uploading…" : "Force Sync Up", null), i(e, (() => {
										var e = a(() => !g());
										return () => e() && un();
									})(), null), C(() => e.disabled = !g() || S()), e;
								}
							}), null), i(e, s(l, {
								get when() {
									return _();
								},
								get children() {
									var e = dt(), t = e.firstChild, n = t.firstChild, r = t.nextSibling.firstChild, a = r.nextSibling, o = a.nextSibling;
									return i(t, O, n), r.$$click = () => j(!1), a.$$click = () => {
										j(!1), P({ allowDeletes: !1 });
									}, o.$$click = () => {
										j(!1), P({ allowDeletes: !0 });
									}, e;
								}
							}), null), e;
						}
					}), L), i(p, s(l, {
						when: r,
						get children() {
							var e = tn(), t = e.firstChild;
							return t.firstChild, t.$$click = I, i(t, () => E() ? "Downloading…" : "Force Full Sync Down", null), i(t, (() => {
								var e = a(() => !g());
								return () => e() && un();
							})(), null), C(() => t.disabled = !g() || E()), e;
						}
					}), L), R.$$click = () => x(!1), C((t) => {
						var n = `text-sm ${g() ? "text-green-500" : "text-yellow-500"}`, r = e.dbBrowserPath ?? "/debug/db";
						return n !== t.e && u(N, t.e = n), r !== t.t && o(R, "href", t.t = r), t;
					}, {
						e: void 0,
						t: void 0
					}), d;
				})(), (() => {
					var e = rn();
					return e.$$keydown = (e) => {
						e.key === "Escape" && x(!1);
					}, e.$$click = () => x(!1), e;
				})()];
			}
		}), null), C(() => o(p, "aria-expanded", b())), d;
	})();
};
e(["click", "keydown"]);
export { S as AuthContext, j as AuthPanel, r as AuthProvider, st as DatabaseBrowser, er as DbStatusDropdown, z as LoginPage, V as ProtectedRoute, H as createSupabaseClient, w as useAuth };

//# sourceMappingURL=index.mjs.map
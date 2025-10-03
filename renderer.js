const axios = require('axios');
const fs = require('fs-extra');
const { machineIdSync } = require('node-machine-id');
const path = require('path');
const { app } = require('@electron/remote'); // ✅ get app from @electron/remote

const BACKEND_URL = 'http://localhost:3000';
const TOKEN_FILE = path.join(app.getPath("userData"), "token.json"); // ✅ writable path
const fingerprint = machineIdSync();

document.addEventListener('DOMContentLoaded', async () => {
    // ---------------------------
    // License page logic
    // ---------------------------
    const submitBtn = document.getElementById('submit');
    if (submitBtn) {
        submitBtn.addEventListener('click', async () => {
            const licenseKey = document.getElementById('licenseKey').value.trim();
            if (!licenseKey) return;

            try {
                const res = await axios.post(`${BACKEND_URL}/api/license/validate`, {
                    licenseKey,
                    fingerprint
                });

                const token = res.data.token;

                // Save token
                await fs.writeJson(TOKEN_FILE, { token });

                console.log("[Frontend] New token saved:", token);
                console.log("[Frontend] Saved fingerprint:", fingerprint);

                // Redirect to home page
                window.location.href = 'home.html';
            } catch (err) {
                document.getElementById('msg').innerText =
                    err.response?.data?.error || 'Error validating license';
            }
        });
    }

    // ---------------------------
    // Home page logic
    // ---------------------------
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await fs.remove(TOKEN_FILE);
            console.log("[Frontend] Token removed, logging out...");
            window.location.href = 'license.html';
        });
    }

    // ✅ Auto-login check on home page
    if (window.location.pathname.endsWith("home.html")) {
        if (await fs.pathExists(TOKEN_FILE)) {
            const saved = await fs.readJson(TOKEN_FILE);
            if (saved?.token) {
                console.log("[Frontend] Saved token:", saved.token);
                console.log("[Frontend] Saved fingerprint:", fingerprint);

                try {
                    const res = await axios.post(`${BACKEND_URL}/api/token/validate`, {
                        token: saved.token,
                        fingerprint
                    });

                    if (res.data.valid) {
                        console.log("[Frontend] Auto-login success ✅ token valid!");
                    } else {
                        console.log("[Frontend] Auto-login failed ❌ token invalid, redirecting...");
                        window.location.href = 'license.html';
                    }
                } catch (err) {
                    console.log("[Frontend] Validation error:", err.message);
                    window.location.href = 'license.html';
                }
            } else {
                console.log("[Frontend] No token found inside token.json, redirecting...");
                window.location.href = 'license.html';
            }
        } else {
            console.log("[Frontend] token.json not found, redirecting...");
            window.location.href = 'license.html';
        }
    }
});

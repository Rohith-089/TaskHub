document.addEventListener('DOMContentLoaded', () => {

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    const roleSelect = document.getElementById('roleSelect');

    // 🔄 Clear inputs on load
    loginForm.reset();
    registerForm.reset();

    // 🔁 Validate token before redirect
    if (storage.getToken()) {
        apiRequest('/auth/me')
            .then(() => {
                window.location.href = '/dashboard';
            })
            .catch(() => {
                storage.clear();
            });
    }

    // 🔀 Tab Switching
    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    });

    registerTab.addEventListener('click', () => {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.style.display = 'block';
        loginForm.style.display = 'none';
    });

    // 🔐 Admin/User mode toggle (UI only)
    roleSelect.addEventListener('change', () => {
        if (roleSelect.value === 'admin') {
            registerTab.style.display = 'none';
            loginTab.click();
            showNotification('Admin accounts cannot be registered. Use login.');
        } else {
            registerTab.style.display = 'block';
        }
    });

    // 🚀 LOGIN (FIXED: uses form-data)
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value.trim();

        try {
            // ✅ OAuth2 form-data
            const formData = new URLSearchParams();
            formData.append('username', email);   // ⚠️ required name
            formData.append('password', password);

            const res = await fetch('/api/v1/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: formData
            });

            const tokenData = await res.json();

            if (!res.ok) {
                throw new Error(tokenData.detail || 'Login failed');
            }

            // ✅ Save token
            storage.setToken(tokenData.access_token);

            // ✅ Fetch user
            const user = await apiRequest('/auth/me');
            storage.setUser(user);

            showNotification('Login successful!');
            window.location.href = '/dashboard';

        } catch (error) {
            console.error('Login error:', error);
            storage.clear();
            showNotification(error.message || 'Login failed', 'error');
        }
    });

    // ✨ REGISTER (JSON is correct here)
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value.trim();

        try {
            await apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });

            showNotification('Registration successful! Please login.');
            loginTab.click();

        } catch (error) {
            console.error('Register error:', error);
            showNotification(error.message || 'Registration failed', 'error');
        }
    });

});
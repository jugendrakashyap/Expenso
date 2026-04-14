export const getToken = () => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
};

export const setToken = (token) => {
    localStorage.setItem('token', token);
    document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}`;
};

export const removeToken = () => {
    localStorage.removeItem('token');
    document.cookie = 'token=; path=/; max-age=0';
};

export const isLoggedIn = () => !!getToken();

import type {
    InternalAxiosRequestConfig,
    //AxiosResponse,
} from "axios";
import axios from "axios";

// Cập nhật baseURL có kèm context-path /Library_Management_System khớp với backend
const axiosClient = axios.create({
    baseURL:
        import.meta.env.VITE_API_BASE_URL ||
        "http://localhost:8080/Library_Management_System",
    headers: {
        "Content-Type": "application/json",
    },
});

// Request Interceptor: Tự động gắn Bearer Token nếu có trong localStorage
axiosClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem("accessToken");
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// // Response Interceptor: Xử lý dữ liệu trả về hoặc bắt lỗi 401/403
// // Response Interceptor
// axiosClient.interceptors.response.use(
//     (response: AxiosResponse) => response,
//     (error) => {
//         const { status } = error.response || {};

//         if (status === 401) {
//             localStorage.removeItem("accessToken");

//             // Chỉ chuyển đến đăng nhập nếu đang truy cập trang cần xác thực
//             const currentPath = window.location.pathname;
//             const isProtectedPage =
//                 currentPath.startsWith("/admin") ||
//                 currentPath === "/my-orders";

//             if (isProtectedPage && currentPath !== "/login") {
//                 window.location.href = "/login";
//             }
//         }

//         return Promise.reject(error.response?.data || error.message);
//     },
// );


// Response Interceptor: Xử lý dữ liệu trả về hoặc bắt lỗi 401/403
// Response Interceptor
// src/services/axiosClient.ts
axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const { status } = error.response || {};

        if (status === 401) {
            localStorage.removeItem("accessToken");
            const currentPath = window.location.pathname;
            const isProtectedPage =
                currentPath.startsWith("/admin") ||
                currentPath === "/my-orders" ||
                currentPath.includes("profile") ||
                currentPath.includes("change-password");

            if (isProtectedPage && currentPath !== "/login") {
                window.location.href = "/login";
            }
        }

        // 🎯 RẤT QUAN TRỌNG: Trả về error.response.data (chứa object { code, message } của Spring Boot)
        return Promise.reject(error.response?.data || error);
    }
);


export default axiosClient;

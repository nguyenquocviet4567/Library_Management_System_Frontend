// import axios from 'axios';

// // Lấy câu thông báo lỗi từ backend (response.data.message) hoặc từ Error thường.
// // Dùng chung cho toast / thông báo lỗi ở mọi trang.
// export function getErrorMessage(err: unknown, fallback: string): string {
//     if (axios.isAxiosError<{ message?: string }>(err)) {
//         return err.response?.data?.message || fallback;
//     }
//     if (err instanceof Error && err.message) return err.message;
//     if (typeof err === 'string' && err) return err;
//     return fallback;
// }





// // src/utils/getErrorMessage.ts
// export const getErrorMessage = (err: unknown, defaultMsg: string): string => {
//     if (!err) return defaultMsg;

//     // 1. Trường hợp err là Object do Axios Response Interceptor reject (chứa message từ Backend)
//     if (typeof err === 'object' && err !== null) {
//         const errorObj = err as Record<string, any>;
        
//         // Nếu Backend trả về { code: 1002, message: "Mật khẩu cũ không chính xác" }
//         if (typeof errorObj.message === 'string' && errorObj.message.trim() !== '') {
//             return errorObj.message;
//         }

//         // Trường hợp axiosClient trả về response object chưa bóc tách
//         if (errorObj.response?.data?.message) {
//             return errorObj.response.data.message;
//         }
//     }

//     // 2. Trường hợp err là chuỗi String
//     if (typeof err === 'string' && err.trim() !== '') {
//         return err;
//     }

//     // 3. Trường hợp err là Instance Error mặc định của JS
//     if (err instanceof Error && err.message) {
//         return err.message;
//     }

//     return defaultMsg;
// };


// src/utils/getErrorMessage.ts
interface ErrorLike {
    message?: unknown;
    response?: {
        data?: {
            message?: unknown;
        };
    };
}

const isNonEmptyString = (value: unknown): value is string =>
    typeof value === 'string' && value.trim() !== '';

export const getErrorMessage = (err: unknown, defaultMsg: string): string => {
    if (!err) return defaultMsg;

    // 1. Chuỗi thuần
    if (isNonEmptyString(err)) return err;

    // 2. Object: lỗi đã bóc tách từ interceptor ({ code, message })
    //    hoặc AxiosError chưa bóc tách (response.data.message)
    if (typeof err === 'object') {
        const { message, response } = err as ErrorLike;

        if (isNonEmptyString(message)) return message;
        if (isNonEmptyString(response?.data?.message)) return response.data.message;
    }

    return defaultMsg;
};
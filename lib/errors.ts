/** Chuyển lỗi ghi file của hệ điều hành thành câu tiếng Việt dễ hiểu. */
export function describeFsError(e: unknown): string {
  const code = (e as NodeJS.ErrnoException)?.code;
  switch (code) {
    case "EACCES":
    case "EPERM":
      return "Máy chủ không có quyền ghi vào thư mục public/uploads hoặc data. Hãy cấp quyền ghi cho tài khoản chạy website (xem README).";
    case "EROFS":
      return "Hệ thống file của máy chủ ở chế độ chỉ đọc nên không lưu được. Hosting kiểu serverless (Vercel, Netlify) không phù hợp với website này; hãy dùng VPS hoặc Docker có volume.";
    case "ENOSPC":
      return "Ổ đĩa của máy chủ đã đầy.";
    case "ENOENT":
      return "Không tìm thấy thư mục lưu dữ liệu trên máy chủ (data hoặc public/uploads).";
    default:
      return "Lỗi máy chủ khi lưu dữ liệu. Xem log của website để biết chi tiết.";
  }
}

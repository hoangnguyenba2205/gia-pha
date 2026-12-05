// Cấu hình kho GitHub chứa dữ liệu gia phả.
// Khi chạy trên https://<tài-khoản>.github.io/<tên-kho>/ app tự nhận ra owner và repo, có thể để trống.
// Khi chạy ở chỗ khác (máy tính, Netlify, Cloudflare Pages...) thì điền owner và repo.
window.GP_CONFIG = {
  owner: 'hoangnguyenba2205',  // tên tài khoản GitHub
  repo: 'gia-pha',      // tên kho
  branch: 'main',
  dataPath: 'data/giapha.json',
  photoDir: 'photos/'
};

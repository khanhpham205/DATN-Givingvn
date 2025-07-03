function removeVietnameseTones(str) {
    return str
      .normalize('NFD')                 // Tách chữ cái và dấu
      .replace(/[\u0300-\u036f]/g, '') // Xóa các dấu
      .replace(/đ/g, 'd')              // Thay đ -> d
      .replace(/Đ/g, 'D')              // Thay Đ -> D
      .toLowerCase();                  // Chuyển về chữ thường
}

// export default {
//   removeVietnameseTones,
// };

module.exports = { removeVietnameseTones };
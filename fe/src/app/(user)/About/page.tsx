import React from 'react';
import { Users, Target, Shield, Award, Globe, Phone, Mail, MapPin } from 'lucide-react';

const CharityAboutPage = () => {
  return (
    <div className="bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-16">

        {/* Hero Section */}
        <section className="bg-white shadow-lg px-6 py-12 rounded-2xl text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-red-500 to-pink-500 p-3 rounded-full">
              <Users className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Về chúng tôi</h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-base leading-relaxed">
            Chúng tôi là tổ chức từ thiện hoạt động vì cộng đồng, mang lại hy vọng và niềm tin cho những hoàn cảnh khó khăn trong xã hội.
          </p>
        </section>

        {/* Giới thiệu */}
        <section className="bg-white shadow-lg px-6 py-10 rounded-2xl">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Giới thiệu về tổ chức</h3>
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div>
              <p className="text-gray-700 mb-4 leading-relaxed">
                Tổ chức Từ thiện Nhân ái được thành lập với sứ mệnh mang lại những giá trị tốt đẹp cho cộng đồng. 
                Chúng tôi hoạt động trên nhiều lĩnh vực như giáo dục, y tế, hỗ trợ người nghèo, trẻ em mồ côi và các hoàn cảnh khó khăn khác trong xã hội.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Với đội ngũ tình nguyện viên tận tâm và các nhà hảo tâm, chúng tôi đã và đang nỗ lực để tạo ra những thay đổi tích cực, mang lại hy vọng cho những người cần được giúp đỡ.
              </p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-red-500" />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Cộng đồng</h4>
              <p className="text-gray-600">Kết nối và hỗ trợ cộng đồng</p>
            </div>
          </div>
        </section>

        {/* Tiêu chí hoạt động */}
        <section className="bg-white shadow-lg px-6 py-10 rounded-2xl">
          <h3 className="text-2xl font-bold text-gray-800 text-center mb-8 pb-3">Tiêu chí hoạt động</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Target className="w-8 h-8 text-blue-500" />, title: 'Minh bạch', desc: 'Công khai, minh bạch trong mọi hoạt động và sử dụng nguồn lực' },
              { icon: <Shield className="w-8 h-8 text-green-500" />, title: 'Tin cậy', desc: 'Xây dựng niềm tin thông qua các hoạt động thiết thực và hiệu quả' },
              { icon: <Award className="w-8 h-8 text-purple-500" />, title: 'Chất lượng', desc: 'Cam kết mang lại chất lượng cao trong mọi dự án và hoạt động' },
              { icon: <Globe className="w-8 h-8 text-orange-500" />, title: 'Bền vững', desc: 'Tạo ra những thay đổi tích cực và bền vững cho cộng đồng' },
            ].map((item, idx) => (
              <div key={idx} className="text-center bg-slate-50 p-6 rounded-xl border border-gray-100 shadow-md hover:shadow-lg transition">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                  {item.icon}
                </div>
                <h4 className="text-lg font-semibold text-gray-800 mb-2">{item.title}</h4>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chính sách hoạt động */}
        <section className="bg-white shadow-lg px-6 py-10 rounded-2xl">
          <h3 className="text-2xl font-bold text-gray-800 text-center mb-8 pb-3">Chính sách hoạt động</h3>
          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <h4 className="ml-6 text-lg font-semibold text-blue-600 mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2" /> Chính sách minh bạch
              </h4>
              <ul className="list-disc ml-5 text-gray-700 space-y-2">
                <li>Công khai báo cáo tài chính hàng quý</li>
                <li>Minh bạch trong việc phân bổ và sử dụng nguồn lực</li>
                <li>Cung cấp thông tin chi tiết về các dự án</li>
                <li>Cho phép giám sát từ các cơ quan quản lý</li>
              </ul>
            </div>
            <div>
              <h4 className="ml-6 text-lg font-semibold text-green-600 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" /> Chính sách hỗ trợ
              </h4>
              <ul className="list-disc ml-5 text-gray-700 space-y-2">
                <li>Ưu tiên hỗ trợ trẻ em mồ côi và người già neo đơn</li>
                <li>Hỗ trợ giáo dục cho trẻ em có hoàn cảnh khó khăn</li>
                <li>Cung cấp y tế và chăm sóc sức khỏe</li>
                <li>Hỗ trợ sinh kế và tạo việc làm</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Liên hệ */}
        <section className="bg-white shadow-lg px-6 py-10 rounded-2xl">
          <h3 className="text-2xl font-bold text-gray-800 text-center mb-8 pb-3">Liên hệ với chúng tôi</h3>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Phone className="w-6 h-6 text-red-500" />
              </div>
              <h4 className="text-base font-semibold text-gray-800 mb-1">Điện thoại</h4>
              <p className="text-gray-600 text-sm">0123 456 789</p>
            </div>
            <div>
              <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Mail className="w-6 h-6 text-blue-500" />
              </div>
              <h4 className="text-base font-semibold text-gray-800 mb-1">Email</h4>
              <p className="text-gray-600 text-sm">nhathuy16122005@gmail.com</p>
            </div>
            <div>
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-6 h-6 text-green-500" />
              </div>
              <h4 className="text-base font-semibold text-gray-800 mb-1">Địa chỉ</h4>
              <p className="text-gray-600 text-sm">123 Đường ABC, Quận 1, TP.HCM</p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default CharityAboutPage;

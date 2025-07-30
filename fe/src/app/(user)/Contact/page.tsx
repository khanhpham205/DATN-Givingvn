"use client"
import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, User } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc!');
      return;
    }

    alert('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.');
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-16">

        {/* Hero Section */}
      <section className="bg-white shadow-lg rounded-2xl px-6 py-12 text-center mb-12">
  <h2 className="text-4xl font-bold text-gray-800 mb-6">
    Liên hệ với chúng tôi
  </h2>
  <p className="text-lg text-gray-600 max-w-2xl mx-auto">
    Chúng tôi luôn sẵn sàng hỗ trợ bạn. Hãy liên hệ với chúng tôi qua các thông tin dưới đây hoặc gửi tin nhắn trực tiếp.
  </p>
</section>


        {/* Contact Content */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-xl p-8 space-y-10">
              <h3 className="text-2xl font-bold text-gray-800 mb-5">Thông tin liên hệ</h3>
              
              {[
                {
                  icon: <MapPin className="w-6 h-6 text-white" />,
                  bg: "from-blue-500 to-purple-500",
                  title: "Địa chỉ trụ sở",
                  desc: "123 Đường ABC, Quận 1, TP.HCM"
                },
                {
                  icon: <Phone className="w-6 h-6 text-white" />,
                  bg: "from-green-500 to-teal-500",
                  title: "Số điện thoại",
                  desc: "0123 456 789"
                },
                {
                  icon: <Mail className="w-6 h-6 text-white" />,
                  bg: "from-red-500 to-pink-500",
                  title: "Email",
                  desc: "nhathuy16122005@gmail.com"
                },
                {
                  icon: <Clock className="w-6 h-6 text-white" />,
                  bg: "from-orange-500 to-yellow-500",
                  title: "Giờ làm việc",
                  desc: (
                    <>
                      <p>Thứ 2 - Thứ 6: 8:00 - 18:00</p>
                      <p>Thứ 7: 8:00 - 12:00</p>
                      <p>Chủ nhật: Nghỉ</p>
                    </>
                  )
                }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start space-x-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${item.bg} rounded-full flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-1">{item.title}</h4>
                    <div className="text-gray-600 text-sm">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contact Form */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Gửi tin nhắn</h3>

              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên *</label>
                    <div className="relative">
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Nhập họ và tên"
                      />
                      <User className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        placeholder="Nhập email"
                      />
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2  w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </div>

<div>
  <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
  <div className="relative">
   
    <input
      type="tel"
      name="phone"
      value={formData.phone}
      onChange={handleInputChange}
      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      placeholder="Nhập số điện thoại"
    />
     <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
  </div>
</div>


                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Chủ đề *</label>
                  <input
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Nhập chủ đề"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tin nhắn *</label>
                  <div className="relative">
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={6}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                      placeholder="Nhập tin nhắn của bạn..."
                    />

                  </div>
                </div>

                <button
                  onClick={handleSubmit}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-transform duration-200 transform hover:scale-105 flex items-center justify-center space-x-2"
                >
                  <Send className="w-5 h-5" />
                  <span>Gửi tin nhắn</span>
                </button>
              </div>
            </div>

          </div>
        </section>
      </div>
    </div>
  );
}

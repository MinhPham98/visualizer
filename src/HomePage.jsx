import React, { useState } from 'react';
import { Layers, Globe, Compass, Cylinder, HelpCircle, ArrowRight, Play, Cpu, Waves, Sparkles, BookOpen, Users, GraduationCap, Award, Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react';

const HomePage = ({ navigate }) => {
  const [activeSubject, setActiveSubject] = useState('all'); // 'all' | 'math' | 'physics'

  const visualizers = [
    {
      id: 'tichphandabien',
      path: '/tichphandabien',
      title: 'Tích phân Đa biến 3D',
      subject: 'math',
      subjectLabel: 'Toán cao cấp',
      subjectColor: '#06b6d4',
      badges: ['3D Calculus', 'Cực / Trụ / Cầu', 'Dirichlet'],
      description: 'Trực quan hóa miền tích phân kép, tích phân ba lớp trên không gian 3 chiều. Hỗ trợ quét góc phi, theta, bán kính r, gióng tọa độ Đề-các và xem lát cắt Cap.',
      status: 'active',
      statusLabel: 'Sẵn sàng trải nghiệm',
      icon: <Layers size={24} style={{ color: '#06b6d4' }} />
    },
    {
      id: 'conlacdon',
      path: '/conlacdon',
      title: 'Dao động Con lắc đơn',
      subject: 'physics',
      subjectLabel: 'Vật lý cơ học',
      subjectColor: '#a855f7',
      badges: ['Con lắc đơn', 'Dao động điều hòa', 'Đồ thị hình sin'],
      description: 'Mô phỏng động lực học con lắc đơn. Thay đổi chiều dài l, khối lượng m, gia tốc trọng trường g để tính chu kỳ T, tần số góc và vẽ đồ thị li độ góc thời gian thực.',
      status: 'active',
      statusLabel: 'Sẵn sàng trải nghiệm',
      icon: <Waves size={24} style={{ color: '#a855f7' }} />
    },
    {
      id: 'dientutruong',
      path: '#',
      title: 'Điện từ trường & Đường sức',
      subject: 'physics',
      subjectLabel: 'Vật lý điện từ',
      subjectColor: '#ec4899',
      badges: ['Điện tích', 'Lưỡng cực điện', 'Vector lực'],
      description: 'Biểu diễn các hạt điện tích điểm và vẽ đường sức điện trường, từ trường 3D tương tác. Giúp học sinh nắm vững khái niệm đường sức lực vô hình.',
      status: 'coming',
      statusLabel: 'Sắp ra mắt',
      icon: <Cpu size={24} style={{ color: '#ec4899' }} />
    },
    {
      id: 'fourier',
      path: '#',
      title: 'Chuỗi Fourier & Sóng âm',
      subject: 'math',
      subjectLabel: 'Toán kỹ thuật',
      subjectColor: '#eab308',
      badges: ['Chuỗi Fourier', 'Tổng sóng Sin', 'Tần số'],
      description: 'Trực quan hóa cách xếp chồng vô số sóng hình sin cơ bản để tạo nên các dạng sóng vuông, sóng răng cưa, sóng tam giác. Ứng dụng trong xử lý tín hiệu.',
      status: 'coming',
      statusLabel: 'Sắp ra mắt',
      icon: <Sparkles size={24} style={{ color: '#eab308' }} />
    }
  ];

  const filteredVisualizers = activeSubject === 'all' 
    ? visualizers 
    : visualizers.filter(v => v.subject === activeSubject);

  return (
    <div style={{
      height: '100vh',
      overflowY: 'auto',
      background: 'radial-gradient(circle at top, #141829 0%, #090a0f 100%)',
      color: '#f1f3f9',
      padding: '40px 20px 80px',
      fontFamily: "'Inter', 'Outfit', sans-serif",
      boxSizing: 'border-box'
    }}>
      {/* Header Landing Section */}
      <header style={{
        maxWidth: '1200px',
        margin: '0 auto 60px',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <BookOpen size={32} style={{ color: '#a855f7', filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.5))' }} />
          <span style={{ fontSize: '20px', fontWeight: 'bold', letterSpacing: '1px', background: 'linear-gradient(135deg, #fff, #9aa2b5)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            MINH PHAM DIGITAL
          </span>
        </div>
        <h1 style={{
          fontSize: '42px',
          fontWeight: '800',
          margin: '0 0 16px',
          background: 'linear-gradient(135deg, #fff 30%, #06b6d4, #a855f7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.5px'
        }}>
          Thư Viện Trực Quan Hóa Khoa Học 3D
        </h1>
        <p style={{
          fontSize: '16px',
          color: '#9aa2b5',
          maxWidth: '680px',
          margin: '0 auto 32px',
          lineHeight: '1.6'
        }}>
          Dự án chuyển đổi số giáo dục nhằm trực quan hóa các công thức Toán học giải tích và Vật lý học phổ thông/đại cương. Giúp học sinh học tập chủ động, ghi nhớ kiến thức qua tương tác đồ họa 3D sống động.
        </p>

        {/* Filter Navigation Bar */}
        <div style={{
          display: 'inline-flex',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '4px',
          gap: '4px'
        }}>
          <button
            onClick={() => setActiveSubject('all')}
            style={{
              background: activeSubject === 'all' ? 'rgba(255, 255, 255, 0.08)' : 'none',
              border: 'none',
              color: activeSubject === 'all' ? '#fff' : '#9aa2b5',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.25s'
            }}
          >
            Tất cả chủ đề
          </button>
          <button
            onClick={() => setActiveSubject('math')}
            style={{
              background: activeSubject === 'math' ? 'rgba(6, 182, 212, 0.15)' : 'none',
              border: 'none',
              color: activeSubject === 'math' ? '#22d3ee' : '#9aa2b5',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.25s'
            }}
          >
            Toán học
          </button>
          <button
            onClick={() => setActiveSubject('physics')}
            style={{
              background: activeSubject === 'physics' ? 'rgba(168, 85, 247, 0.15)' : 'none',
              border: 'none',
              color: activeSubject === 'physics' ? '#c084fc' : '#9aa2b5',
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.25s'
            }}
          >
            Vật lý học
          </button>
        </div>
      </header>

      {/* Grid of Topics */}
      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '24px'
      }}>
        {filteredVisualizers.map((vis) => {
          const isActive = vis.status === 'active';
          return (
            <div
              key={vis.id}
              onClick={() => isActive && navigate(vis.path)}
              style={{
                background: 'rgba(25, 27, 39, 0.45)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: isActive ? 'pointer' : 'default',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                if (isActive) {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.borderColor = vis.subjectColor + '50';
                  e.currentTarget.style.boxShadow = `0 12px 30px rgba(0, 0, 0, 0.5), 0 0 15px ${vis.subjectColor}20`;
                }
              }}
              onMouseLeave={(e) => {
                if (isActive) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
                }
              }}
            >
              {/* Header inside Card */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    background: 'rgba(0, 0, 0, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {vis.icon}
                  </div>
                  
                  {/* Subject Badge */}
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    backgroundColor: vis.subjectColor + '15',
                    color: vis.subjectColor,
                    border: '1px solid ' + vis.subjectColor + '30'
                  }}>
                    {vis.subjectLabel}
                  </span>
                </div>

                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  margin: '0 0 10px',
                  color: '#fff'
                }}>
                  {vis.title}
                </h3>

                {/* Badges List */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                  {vis.badges.map((badge, idx) => (
                    <span key={idx} style={{
                      fontSize: '9px',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      color: '#9aa2b5',
                      border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}>
                      {badge}
                    </span>
                  ))}
                </div>

                <p style={{
                  fontSize: '12px',
                  lineHeight: '1.5',
                  color: '#9aa2b5',
                  margin: '0 0 20px'
                }}>
                  {vis.description}
                </p>
              </div>

              {/* Status & CTA footer */}
              <div style={{
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                paddingTop: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: isActive ? '#22c55e' : '#fbbf24',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: isActive ? '#22c55e' : '#fbbf24',
                    display: 'inline-block',
                    boxShadow: isActive ? '0 0 8px #22c55e' : 'none'
                  }} />
                  {vis.statusLabel}
                </span>

                {isActive && (
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: vis.subjectColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#000'
                  }}>
                    <ArrowRight size={14} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </main>

      {/* SECTION 2: GIÁ TRỊ CỐT LÕI (WHY CHOOSE US) */}
      <section style={{
        maxWidth: '1200px',
        margin: '80px auto',
        textAlign: 'center'
      }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: '700',
          marginBottom: '40px',
          background: 'linear-gradient(135deg, #fff, #9aa2b5)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Tại Sao Chọn Minh Pham Digital?
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          <div style={{
            background: 'rgba(25, 27, 39, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '16px',
            padding: '30px 24px',
            textAlign: 'left',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(6, 182, 212, 0.3)';
            e.currentTarget.style.transform = 'translateY(-4px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.1)', display: 'flex', alignItems: 'center', marginBottom: '20px', justifyContent: 'center' }}>
              <Sparkles size={22} style={{ color: '#06b6d4' }} />
            </div>
            <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px' }}>Trực Quan Tuyệt Đối</h3>
            <p style={{ color: '#9aa2b5', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>
              Biến các công thức trừu tượng, tích phân phức tạp hoặc chuyển động lực học vô hình thành các thực thể 3D động, sinh động và rõ nét trong không gian.
            </p>
          </div>

          <div style={{
            background: 'rgba(25, 27, 39, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '16px',
            padding: '30px 24px',
            textAlign: 'left',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.3)';
            e.currentTarget.style.transform = 'translateY(-4px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(168, 85, 247, 0.1)', display: 'flex', alignItems: 'center', marginBottom: '20px', justifyContent: 'center' }}>
              <Cpu size={22} style={{ color: '#a855f7' }} />
            </div>
            <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px' }}>Tương Tác Thực Tế</h3>
            <p style={{ color: '#9aa2b5', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>
              Học sinh tự do trượt điều chỉnh độ dài dây, khối lượng, gia tốc trọng trường, hoặc miền quét để quan sát trực tiếp các vector lực biến đổi liên tục.
            </p>
          </div>

          <div style={{
            background: 'rgba(25, 27, 39, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '16px',
            padding: '30px 24px',
            textAlign: 'left',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(234, 179, 8, 0.3)';
            e.currentTarget.style.transform = 'translateY(-4px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(234, 179, 8, 0.1)', display: 'flex', alignItems: 'center', marginBottom: '20px', justifyContent: 'center' }}>
              <Award size={22} style={{ color: '#eab308' }} />
            </div>
            <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px' }}>Phương Pháp Chuẩn Hóa</h3>
            <p style={{ color: '#9aa2b5', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>
              Cấu trúc nội dung chuẩn chương trình phổ thông và đại học, cung cấp các gợi ý biểu thức mẫu thường gặp và hệ số tính toán chính xác tuyệt đối.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5: ĐỐI TƯỢNG PHÙ HỢP (TARGET AUDIENCE) */}
      <section style={{
        maxWidth: '1200px',
        margin: '80px auto',
        textAlign: 'center',
        padding: '0 20px'
      }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: '700',
          marginBottom: '10px',
          background: 'linear-gradient(135deg, #fff, #9aa2b5)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Giải Pháp Toàn Diện Cho Người Học Và Người Dạy
        </h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '40px' }}>
          Tối ưu hóa phương pháp truyền đạt và tiếp thu kiến thức khoa học tự nhiên.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '30px',
          textAlign: 'left'
        }}>
          {/* Student Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.03) 0%, rgba(25, 27, 39, 0.4) 100%)',
            border: '1px solid rgba(168, 85, 247, 0.15)',
            borderRadius: '20px',
            padding: '36px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <GraduationCap size={22} style={{ color: '#c084fc' }} />
              </div>
              <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', margin: 0 }}>Dành cho Học sinh & Sinh viên</h3>
            </div>
            <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                'Hiểu bản chất công thức trong vài giây thay vì ngồi học thuộc lòng hàng giờ.',
                'Tăng tư duy không gian, bứt phá điểm số các môn tự nhiên.',
                'Học tập mọi lúc, mọi nơi trên mọi thiết bị.'
              ].map((text, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: '#9aa2b5', lineHeight: '1.5' }}>
                  <CheckCircle2 size={16} style={{ color: '#c084fc', flexShrink: 0, marginTop: '2px' }} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Teacher Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.03) 0%, rgba(25, 27, 39, 0.4) 100%)',
            border: '1px solid rgba(6, 182, 212, 0.15)',
            borderRadius: '20px',
            padding: '36px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={22} style={{ color: '#22d3ee' }} />
              </div>
              <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 'bold', margin: 0 }}>Dành cho Giáo viên & Giảng viên</h3>
            </div>
            <ul style={{ padding: 0, margin: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                'Kho học liệu trực quan có sẵn, không tốn thời gian tự dựng mô hình.',
                'Bài giảng sinh động, thu hút 100% sự chú ý của học sinh trong lớp.',
                'Dễ dàng nhúng (embed) vào giáo án điện tử hoặc bài giảng trực tuyến.'
              ].map((text, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', color: '#9aa2b5', lineHeight: '1.5' }}>
                  <CheckCircle2 size={16} style={{ color: '#22d3ee', flexShrink: 0, marginTop: '2px' }} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 6: SỐ LIỆU & ĐÁNH GIÁ (SOCIAL PROOF) */}
      <section style={{
        maxWidth: '1200px',
        margin: '100px auto 80px',
        textAlign: 'center',
        padding: '60px 40px',
        background: 'linear-gradient(180deg, rgba(25, 27, 39, 0.2) 0%, rgba(25, 27, 39, 0.5) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.03)',
        borderRadius: '24px'
      }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: '700',
          marginBottom: '48px',
          background: 'linear-gradient(135deg, #fff, #9aa2b5)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Những Con Số Ấn Tượng
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '40px'
        }}>
          <div>
            <div style={{ fontSize: '48px', fontWeight: '800', color: '#a855f7', textShadow: '0 0 20px rgba(168, 85, 247, 0.3)', marginBottom: '12px', fontFamily: "'Outfit', sans-serif" }}>
              5,000+
            </div>
            <p style={{ color: '#fff', fontSize: '14px', fontWeight: '600', margin: '0 0 6px' }}>Học viên trải nghiệm</p>
            <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>Học sinh & Sinh viên đang trải nghiệm mô hình mỗi ngày.</p>
          </div>

          <div>
            <div style={{ fontSize: '48px', fontWeight: '800', color: '#06b6d4', textShadow: '0 0 20px rgba(6, 182, 212, 0.3)', marginBottom: '12px', fontFamily: "'Outfit', sans-serif" }}>
              350+
            </div>
            <p style={{ color: '#fff', fontSize: '14px', fontWeight: '600', margin: '0 0 6px' }}>Mô hình 3D</p>
            <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>Mô hình Toán & Lý chuẩn hóa 3D tương tác chất lượng cao.</p>
          </div>

          <div>
            <div style={{ fontSize: '48px', fontWeight: '800', color: '#22c55e', textShadow: '0 0 20px rgba(34, 197, 94, 0.3)', marginBottom: '12px', fontFamily: "'Outfit', sans-serif" }}>
              92%
            </div>
            <p style={{ color: '#fff', fontSize: '14px', fontWeight: '600', margin: '0 0 6px' }}>Hiểu bài nhanh hơn</p>
            <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>Người học phản hồi hiểu bài nhanh hơn cách học truyền thống.</p>
          </div>
        </div>
      </section>

      {/* SECTION 7: CHÂN TRANG (FOOTER) */}
      <footer style={{
        maxWidth: '1200px',
        margin: '100px auto 0',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '60px 0 30px',
        fontSize: '13px',
        color: '#9aa2b5',
        display: 'flex',
        flexDirection: 'column',
        gap: '40px'
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '40px',
          textAlign: 'left'
        }}>
          {/* Column 1: Short Intro */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 'bold', margin: '0 0 16px', letterSpacing: '0.5px' }}>Minh Pham Digital</h4>
            <p style={{ lineHeight: '1.6', fontSize: '12px', color: '#64748b', margin: 0 }}>
              Dự án Thư Viện Trực Quan Hóa Khoa Học 3D – Tiên phong chuyển đổi số giáo dục trực quan tại Việt Nam. Giúp biến các công thức khô khan thành chuyển động trực quan, sinh động.
            </p>
          </div>

          {/* Column 2: Discover */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 'bold', margin: '0 0 16px', letterSpacing: '0.5px' }}>Khám Phá</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
              <li>
                <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubject('math'); }} style={{ color: '#64748b', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#06b6d4'} onMouseLeave={(e) => e.target.style.color = '#64748b'}>
                  Thư viện Toán học
                </a>
              </li>
              <li>
                <a href="#" onClick={(e) => { e.preventDefault(); setActiveSubject('physics'); }} style={{ color: '#64748b', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#a855f7'} onMouseLeave={(e) => e.target.style.color = '#64748b'}>
                  Thư viện Vật lý
                </a>
              </li>
              <li><span style={{ color: '#64748b' }}>Tính năng tương tác</span></li>
              <li><span style={{ color: '#64748b' }}>Bảng giá (Đang phát triển)</span></li>
            </ul>
          </div>

          {/* Column 3: Contact & Socials */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 'bold', margin: '0 0 16px', letterSpacing: '0.5px' }}>Liên Hệ & Hợp Tác</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px', color: '#64748b', lineHeight: '1.6' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={14} style={{ color: '#a855f7' }} />
                <span>admin@minhphamdigital.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={14} style={{ color: '#06b6d4' }} />
                <span>0336123686</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={14} style={{ color: '#eab308' }} />
                <span>Hà Nội, Việt Nam</span>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: '#64748b', transition: 'color 0.2s', display: 'inline-flex' }} onMouseEnter={(e) => e.currentTarget.style.color = '#3b82f6'} onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'} title="Facebook">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" style={{ color: '#64748b', transition: 'color 0.2s', display: 'inline-flex' }} onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'} onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'} title="Youtube">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>
                </a>
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" style={{ color: '#64748b', transition: 'color 0.2s', display: 'inline-flex' }} onMouseEnter={(e) => e.currentTarget.style.color = '#fff'} onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'} title="Github">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.03)',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          fontSize: '11px',
          color: '#475569'
        }}>
          <span>© 2026 Minh Pham Digital. Bảo lưu mọi quyền.</span>
          <span>Hệ thống giáo dục trực quan 3D tiên phong tại Việt Nam.</span>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;

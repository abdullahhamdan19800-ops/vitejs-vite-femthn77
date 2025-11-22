import React, { useState, useEffect } from 'react';
import { CheckCircle, Send, PenTool, Home, AlertCircle, FileText, Users, Clock, Phone, Mail, MessageSquare } from 'lucide-react';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

// --- بيانات مشروعك ---
const firebaseConfig = {
  apiKey: "AIzaSyBWH9d0OhEcUcTMYxTYIXpw_URi_7Dt51U",
  authDomain: "survey-app999.firebaseapp.com",
  projectId: "survey-app999",
  storageBucket: "survey-app999.firebasestorage.app",
  messagingSenderId: "240042826536",
  appId: "1:240042826536:web:8380f5cd360f40557f8e1d",
  measurementId: "G-T3MCQP57NY"
};

// تهيئة التطبيق
let app, db, auth;
try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
} catch (error) {
  console.error("Firebase initialization error:", error);
}

const App = () => {
  const [user, setUser] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    tenantName: '',
    phoneNumber: '',
    unitNumber: '',
    buildingName: '',
    maintenanceRating: 0,
    cleanlinessRating: 0,
    safetyRating: 0,
    communicationRating: 0,
    renewalRating: 0,
    staffRating: 0,
    responseSpeedRating: 0,
    feedback: ''
  });

  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
        setError('');
      } catch (err) {
        console.error("Auth Error:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if(currentUser) setError('');
    });
    return () => unsubscribe();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRating = (category, value) => {
    setFormData(prev => ({ ...prev, [category]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!db || !user) {
      try {
        if (auth) await signInAnonymously(auth);
      } catch(e) {
        setError('تعذر الاتصال. يرجى تحديث الصفحة.');
        setLoading(false);
        return;
      }
    }

    if (!auth?.currentUser) {
        setError('جاري الاتصال... حاول مرة أخرى.');
        setLoading(false);
        return;
    }

    try {
      await addDoc(collection(db, 'surveys'), {
        ...formData,
        submittedAt: serverTimestamp(),
        userId: auth.currentUser.uid,
        status: 'new'
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error("Error:", err);
      setError('حدث خطأ. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  // --- إصلاح حجم النجوم (Fixed Size) ---
  const StarIcon = ({ filled, onClick }) => (
    <svg 
      onClick={onClick}
      width="32"  // تحديد عرض ثابت بالأرقام
      height="32" // تحديد ارتفاع ثابت بالأرقام
      viewBox="0 0 24 24" 
      fill={filled ? "#facc15" : "none"} 
      stroke={filled ? "#facc15" : "#9ca3af"} 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      // استخدام كلاسات Tailwind لتحديد الحجم بدقة ومنع التمدد
      className="w-7 h-7 sm:w-8 sm:h-8 cursor-pointer transition-transform active:scale-90 flex-shrink-0" 
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );

  const StarRating = ({ category, value, label, icon: Icon }) => (
    <div className="mb-5 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-3 text-gray-700 font-bold text-sm">
        <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600"><Icon size={18} /></div>
        <span>{label}</span>
      </div>
      
      <div className="flex justify-center gap-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon 
            key={star} 
            filled={star <= value} 
            onClick={() => handleRating(category, star)} 
          />
        ))}
      </div>
    </div>
  );

  if (submitted) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">شكراً لك!</h2>
          <p className="text-gray-600 mb-6">تم استلام تقييمك بنجاح.</p>
          <button onClick={() => window.location.reload()} className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium shadow-md">
            إرسال تقييم جديد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-6 px-4 font-sans pb-10">
      <div className="max-w-xl mx-auto">
        <div className="bg-gradient-to-r from-blue-800 to-blue-600 rounded-t-2xl p-6 text-white shadow-lg">
          <div className="text-center mb-4 pb-3 border-b border-blue-400/30">
            <h2 className="text-base font-bold opacity-95">الهلال الأحمر الإماراتي - شركة ذا اتش العقارية</h2>
          </div>
          <h1 className="text-2xl font-bold text-center">استبيان رضا المستأجرين</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-b-2xl shadow-lg p-5 border-t-0">
          {error && (
            <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
              <AlertCircle size={18} /><span>{error}</span>
            </div>
          )}

          <div className="mb-6">
            <h3 className="text-base font-bold text-gray-800 mb-3 border-r-4 border-blue-600 pr-2">البيانات الشخصية</h3>
            <div className="space-y-3">
              <input type="text" name="tenantName" value={formData.tenantName} onChange={handleInputChange} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50" placeholder="اسم المستأجر" />
              <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 text-right" placeholder="رقم الهاتف" />
              <div className="flex gap-3">
                <input type="text" name="buildingName" value={formData.buildingName} onChange={handleInputChange} className="w-1/2 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50" placeholder="اسم المبنى" />
                <input type="text" name="unitNumber" value={formData.unitNumber} onChange={handleInputChange} className="w-1/2 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50" placeholder="رقم الوحدة" />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-base font-bold text-gray-800 mb-3 border-r-4 border-blue-600 pr-2">التقييم</h3>
            <StarRating category="renewalRating" value={formData.renewalRating} label="سهولة تجديد العقد" icon={FileText} />
            <StarRating category="staffRating" value={formData.staffRating} label="تعامل الموظفين" icon={Users} />
            <StarRating category="responseSpeedRating" value={formData.responseSpeedRating} label="سرعة الاستجابة" icon={Clock} />
            <StarRating category="maintenanceRating" value={formData.maintenanceRating} label="الصيانة" icon={PenTool} />
            <StarRating category="cleanlinessRating" value={formData.cleanlinessRating} label="النظافة" icon={CheckCircle} />
            <StarRating category="safetyRating" value={formData.safetyRating} label="الأمن والسلامة" icon={Home} />
          </div>

          <div className="mb-6">
            <h3 className="text-base font-bold text-gray-800 mb-3 border-r-4 border-blue-600 pr-2">ملاحظات</h3>
            <div className="relative">
              <MessageSquare className="absolute top-3 right-3 text-gray-400" size={18} />
              <textarea name="feedback" value={formData.feedback} onChange={handleInputChange} rows="3" className="w-full pr-10 pl-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50" placeholder="اكتب ملاحظاتك هنا..."></textarea>
            </div>
          </div>

          <button type="submit" disabled={loading} className={`w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg flex items-center justify-center gap-2 ${loading ? 'opacity-70' : ''}`}>
            {loading ? <span>جاري الإرسال...</span> : <><span>إرسال التقييم</span><Send size={18} className="rotate-180" /></>}
          </button>
          
          <div className="mt-8 pt-4 border-t border-gray-100 text-center text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} شركة ذا اتش العقارية</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default App;



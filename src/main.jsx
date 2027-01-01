import React,{useEffect,useMemo,useState} from 'react';
import{createRoot}from'react-dom/client';
import{createClient}from'@supabase/supabase-js';
import{AreaChart,Area,BarChart,Bar,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer,Legend}from'recharts';
import{LayoutDashboard,ArrowLeftRight,Landmark,Settings,LogOut,Plus,Sun,Moon,Wallet,TrendingUp,TrendingDown,ArrowRightLeft,Trash2,Users,LockKeyhole,Download,ShieldCheck,CalendarDays,Pencil,Headset,Target}from'lucide-react';import './style.css';
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY;
const sb=url&&key&&!url.includes('YOUR_')?createClient(url,key):null;
console.log('SUPABASE CLIENT CHECK:', {
  clientReady: !!sb,
  projectHost: url ? new URL(url).host : 'URL kosong',
  keyAvailable: !!key
});
const money=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const formatNominal = value =>
  String(value ?? '')
    .replace(/\D/g, '')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const today = () => {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};
function App(){
const [donutTooltip, setDonutTooltip] = useState(null);
  // KUNCI APLIKASI FINANCEPRO
  const [appLocked, setAppLocked] = useState(false);
  const [appPinEnabled, setAppPinEnabled] = useState(
    () => localStorage.getItem('financepro-pin-enabled') === 'true'
  );
  const [appPinInput, setAppPinInput] = useState('');
  const [appPinConfirm, setAppPinConfirm] = useState('');
  const [appPinError, setAppPinError] = useState('');
  const [appPinSetup, setAppPinSetup] = useState(false);
  const [appLockMinutes, setAppLockMinutes] = useState(
  () => localStorage.getItem('financepro-lock-minutes') || '5'
);
  const [appPinDisable, setAppPinDisable] = useState(false);
  const [appLockTimePicker, setAppLockTimePicker] = useState(false);
  // HASH PIN DENGAN PBKDF2
async function hashAppPin(pin, saltBase64) {
  const encoder = new TextEncoder();

  const salt = Uint8Array.from(
    atob(saltBase64),
    c => c.charCodeAt(0)
  );

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 150000,
      hash: 'SHA-256'
    },
    key,
    256
  );

  return btoa(
    String.fromCharCode(...new Uint8Array(bits))
  );
}

// SIMPAN PIN BARU
async function saveAppPin() {
  if (!/^\d{6}$/.test(appPinInput)) {
    setAppPinError('PIN harus terdiri dari 6 angka.');
    return;
  }

  if (appPinInput !== appPinConfirm) {
    setAppPinError('Konfirmasi PIN tidak cocok.');
    return;
  }

  try {
    const saltBytes = crypto.getRandomValues(
      new Uint8Array(16)
    );

    const salt = btoa(
      String.fromCharCode(...saltBytes)
    );

    const hash = await hashAppPin(appPinInput, salt);

    localStorage.setItem('financepro-pin-salt', salt);
    localStorage.setItem('financepro-pin-hash', hash);
    localStorage.setItem('financepro-pin-enabled', 'true');

    // SIMPAN PILIHAN WAKTU AUTO LOCK
    localStorage.setItem(
      'financepro-lock-minutes',
      appLockMinutes
    );

setAppPinEnabled(true);
setAppPinSetup(false);
setAppLockTimePicker(false);
setAppPinInput('');
setAppPinConfirm('');
setAppPinError('');
    
    notify('PIN keamanan berhasil diaktifkan.', 'success');

  } catch (error) {
    setAppPinError('Gagal menyimpan PIN keamanan.');
    console.error(error);
  }
}

// KUNCI APLIKASI
function lockFinancePro() {
  if (!appPinEnabled) {
    setAppPinSetup(true);
    return;
  }

  setAppLocked(true);
  setAppPinInput('');
  setAppPinError('');
}

// BUKA KUNCI APLIKASI
async function unlockFinancePro() {
  if (!/^\d{6}$/.test(appPinInput)) {
    setAppPinError('Masukkan PIN 6 digit.');
    return;
  }

  try {
    const salt = localStorage.getItem('financepro-pin-salt');
    const savedHash = localStorage.getItem('financepro-pin-hash');

    if (!salt || !savedHash) {
      setAppPinError('Data PIN tidak ditemukan. Hubungi Owner.');
      return;
    }

    const enteredHash = await hashAppPin(appPinInput, salt);

    if (enteredHash !== savedHash) {
      setAppPinError('PIN salah. Silakan coba kembali.');
      setAppPinInput('');
      return;
    }

    setAppLocked(false);
    setAppPinInput('');
    setAppPinError('');

  } catch (error) {
    setAppPinError('Gagal memverifikasi PIN.');
    console.error(error);
  }
}
  async function disableAppPin() {
  if (!/^\d{6}$/.test(appPinInput)) {
    setAppPinError('Masukkan PIN lama 6 digit.');
    return;
  }

  try {
    const salt = localStorage.getItem('financepro-pin-salt');
    const savedHash = localStorage.getItem('financepro-pin-hash');

    if (!salt || !savedHash) {
      setAppPinError('Data PIN tidak ditemukan.');
      return;
    }

    const enteredHash = await hashAppPin(appPinInput, salt);

    if (enteredHash !== savedHash) {
      setAppPinError('PIN salah. Silakan coba kembali.');
      setAppPinInput('');
      return;
    }

    localStorage.removeItem('financepro-pin-salt');
    localStorage.removeItem('financepro-pin-hash');
    localStorage.removeItem('financepro-pin-enabled');

    setAppPinEnabled(false);
    setAppLocked(false);
    setAppPinDisable(false);
    setAppPinInput('');
    setAppPinError('');

notify('Kunci Aplikasi berhasil dinonaktifkan.', 'success');
    
  } catch (error) {
    setAppPinError('Gagal menonaktifkan Kunci Aplikasi.');
    console.error(error);
  }
}
async function loadWhatsAppContact() {
  if (!sb) return;

  try {
    const { data, error } = await sb.rpc(
      'get_public_whatsapp_contact'
    );

    if (error) throw error;

    setWhatsappPhone(data?.phone_number || '');
    setWhatsappEnabled(data?.is_enabled === true);
  } catch (error) {
    console.error('Gagal memuat kontak WhatsApp:', error.message);
  }
}
async function changePassword(e) {
  e.preventDefault();

  if (!oldPassword || !newPassword || !confirmPassword) {
    notify('Semua kolom password wajib diisi.');
    return;
  }

  if (newPassword.length < 8) {
    notify('Password baru minimal 8 karakter.');
    return;
  }

  if (newPassword !== confirmPassword) {
    notify('Konfirmasi password tidak cocok.');
    return;
  }

  if (oldPassword === newPassword) {
    notify('Password baru harus berbeda dari password lama.');
    return;
  }

  setPasswordLoading(true);

  try {
    const { error: verifyError } =
      await sb.auth.signInWithPassword({
        email: session.user.email,
        password: oldPassword
      });

    if (verifyError) {
      throw new Error('Password lama tidak benar.');
    }

    const { error } = await sb.auth.updateUser({
      password: newPassword
    });

    if (error) throw error;

    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordForm(false);

    notify('Password berhasil diperbarui.', 'success');

  } catch (error) {
    notify('Gagal mengubah password: ' + error.message);
  } finally {
    setPasswordLoading(false);
  }
}  
  // AUTO LOCK FINANCEPRO SETELAH 5 MENIT
useEffect(() => {
  if (!appPinEnabled || appLocked) return;

  let idleTimer;

  const resetIdleTimer = () => {
    clearTimeout(idleTimer);

    idleTimer = setTimeout(() => {
      setAppLocked(true);
      setAppPinInput('');
      setAppPinError('');
}, Number(appLockMinutes) * 60 * 1000);
  };

  const activityEvents = [
    'mousedown',
    'mousemove',
    'keydown',
    'touchstart',
    'scroll',
    'click'
  ];

  activityEvents.forEach(event => {
    window.addEventListener(event, resetIdleTimer);
  });

  resetIdleTimer();

  return () => {
    clearTimeout(idleTimer);

    activityEvents.forEach(event => {
      window.removeEventListener(event, resetIdleTimer);
    });
  };
}, [appPinEnabled, appLocked, appLockMinutes]);
  
useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log(
          'FinancePro Service Worker aktif:',
          registration.scope
        );
      })
      .catch(error => {
        console.error(
          'FinancePro Service Worker:',
          error
        );
      });
  }
}, []);
  
               // Memuat tujuan pembayaran Premium yang aktif
async function loadPaymentDestinations() {
  if (!sb) return;

  setPaymentDestinationsLoading(true);
  setPaymentDestinationsError('');

  try {
    const { data, error } = await sb.rpc(
      'get_public_premium_payment_destinations'
    );

    if (error) throw error;

    setPaymentDestinations(
      Array.isArray(data) ? data : []
    );
  } catch (error) {
    console.error('Gagal memuat tujuan pembayaran:', error.message);
    setPaymentDestinationsError(
      'Gagal memuat rekening pembayaran. Silakan coba lagi.'
    );
  } finally {
    setPaymentDestinationsLoading(false);
  }
}
               // Membuat permintaan pembayaran Premium
async function createPremiumPaymentRequest() {
    console.log('TOMBOL PEMBAYARAN DIKLIK');

  if (!selectedBillingCycle) {
    notify('Silakan pilih paket Premium terlebih dahulu.');
    return;
  }

  if (!selectedPaymentDestinationId) {
    notify('Silakan pilih rekening tujuan pembayaran.');
    return;
  }

  if (creatingPaymentRequest) return;

  setCreatingPaymentRequest(true);

  try {
    const { data, error } = await sb.rpc(
      'create_premium_payment_request',
      {
        p_billing_cycle: selectedBillingCycle,
        p_payment_destination_id: selectedPaymentDestinationId
      }
    );

    if (error) throw error;

    setPaymentRequestId(data);
await loadPaymentRequestDetails(data);
    notify(
      'Permintaan pembayaran berhasil dibuat. Silakan lanjutkan transfer.',
      'success'
    );

  } catch (error) {
    console.error('Gagal membuat permintaan pembayaran:', error);

    notify(
      error.message || 'Gagal membuat permintaan pembayaran.'
    );

  } finally {
    setCreatingPaymentRequest(false);
  }
}
               
               
async function loadPaymentRequestDetails(requestId) {
  if (!requestId) return;

  setLoadingPaymentRequest(true);

  try {
    const { data, error } = await sb.rpc(
      'get_my_premium_payment_request',
      {
        p_request_id: requestId
      }
    );

    if (error) throw error;

    setPaymentRequestDetails(data);

  } catch (error) {
    console.error(
      'Gagal memuat detail pembayaran:',
      error
    );

    setPaymentRequestDetails(null);

    notify(
      error.message || 'Gagal memuat detail pembayaran.'
    );

  } finally {
    setLoadingPaymentRequest(false);
  }
}

async function uploadPremiumPaymentReceipt() {
  if (!paymentRequestDetails?.id) {
    notify('Permintaan pembayaran tidak ditemukan.');
    return;
  }

  if (paymentRequestDetails.status !== 'pending_payment') {
    notify('Permintaan ini tidak dapat menerima bukti pembayaran.');
    return;
  }

  if (!paymentReceiptFile) {
    notify('Silakan pilih file bukti transfer.');
    return;
  }

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'application/pdf'
  ];

  if (!allowedTypes.includes(paymentReceiptFile.type)) {
    notify('Format file harus JPG, PNG, atau PDF.');
    return;
  }

  if (paymentReceiptFile.size > 5 * 1024 * 1024) {
    notify('Ukuran file maksimal 5 MB.');
    return;
  }

  if (uploadingPaymentReceipt) return;

  setUploadingPaymentReceipt(true);

  try {
    const { data: { user }, error: userError } =
      await sb.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error('Silakan login kembali.');

    const fileExtension =
      paymentReceiptFile.name.split('.').pop().toLowerCase();

    const filePath =
      `${user.id}/${paymentRequestDetails.id}/${crypto.randomUUID()}.${fileExtension}`;

    const { error: uploadError } = await sb.storage
      .from('premium-payment-receipts')
      .upload(filePath, paymentReceiptFile, {
        contentType: paymentReceiptFile.type,
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { error: submitError } = await sb.rpc(
      'submit_premium_payment_receipt',
      {
        p_request_id: paymentRequestDetails.id,
        p_receipt_path: filePath
      }
    );

    if (submitError) throw submitError;

    setPaymentReceiptFile(null);

    await loadPaymentRequestDetails(
      paymentRequestDetails.id
    );

    notify(
      'Bukti transfer berhasil dikirim dan menunggu verifikasi.',
      'success'
    );

  } catch (error) {
    console.error(
      'Gagal mengunggah bukti transfer:',
      error
    );

    notify(
      error.message || 'Gagal mengunggah bukti transfer.'
    );

  } finally {
    setUploadingPaymentReceipt(false);
  }
}

const [session,setSession]=useState(null),
[authLoading,setAuthLoading]=useState(true),
[googleCheckedUserId,setGoogleCheckedUserId]=useState(null),
[page,setPage]=useState('dashboard'),
[showLogin,setShowLogin]=useState(false),
[showPrivacyPage,setShowPrivacyPage]=useState(false),
[showTermsPage,setShowTermsPage]=useState(false),
[selectedArticle,setSelectedArticle]=useState(null),
[dark,setDark]=useState(
  ()=>localStorage.getItem('financepro-theme')!=='light'
),
[period,setPeriod]=useState('month'),
[year,setYear]=useState(new Date().getFullYear());
               useEffect(() => {
  localStorage.setItem(
    'financepro-theme',
    dark ? 'dark' : 'light'
  )
}, [dark])
const [whatsappPhone,setWhatsappPhone]=useState('');
const [whatsappEnabled,setWhatsappEnabled]=useState(false);
useEffect(() => {
  const defaultTitle =
    'FinancePro - Aplikasi Pencatatan Keuangan Pribadi';

  const defaultDescription =
    'FinancePro membantu mengelola pemasukan, pengeluaran, rekening, dan laporan keuangan pribadi dengan lebih mudah.';

  const articleTitle = selectedArticle?.seoTitle ||
    selectedArticle?.title;

  const articleDescription = selectedArticle?.metaDescription ||
    selectedArticle?.excerpt;

  document.title = selectedArticle
    ? articleTitle
    : defaultTitle;

  let description = document.querySelector(
    'meta[name="description"]'
  );

  if (!description) {
    description = document.createElement('meta');
    description.name = 'description';
    document.head.appendChild(description);
  }

  description.content = selectedArticle
    ? articleDescription
    : defaultDescription;

}, [selectedArticle]);   
   useEffect(() => {
  if (authLoading) return;
  if (session && googleCheckedUserId !== session.user.id) {
    return;
  }
  const checkArticleUrl = () => {
    const pathname = window.location.pathname;

    const articleMatch = pathname.match(
      /^\/artikel\/([^/]+)\/?$/
    );

    if (articleMatch) {
      const slug = decodeURIComponent(articleMatch[1]);

      const article = articles.find(item => {
        const articleSlug = item.title
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-');

        return articleSlug === slug;
      });

      setSelectedArticle(article || null);
      return;
    }

    setSelectedArticle(null);

    const routePages = {
      '/': 'dashboard',
      '/dashboard': 'dashboard',
      '/transaksi': 'transactions',
      '/transfer': 'transfers',
      '/laporan': 'reports',
      '/anggaran': 'budgets',
      '/rekening': 'banks',
      '/pengguna': 'users',
      '/backup': 'backup',
      '/keamanan': 'security',
      '/pengaturan': 'settings',
      '/premium': 'upgrade'
    };

    const nextPage = routePages[pathname];

    if (nextPage) {
      setPage(nextPage);
    }
  };

  checkArticleUrl();

  window.addEventListener('popstate', checkArticleUrl);

  return () => {
    window.removeEventListener('popstate', checkArticleUrl);
  };
}, [authLoading, session, googleCheckedUserId]);
     // State Ubah Password
const [oldPassword,setOldPassword]=useState('');
const [newPassword,setNewPassword]=useState('');
const [confirmPassword,setConfirmPassword]=useState('');
const [passwordLoading,setPasswordLoading]=useState(false);
const [showPasswordForm,setShowPasswordForm]=useState(false);
               // Tujuan pembayaran Premium
const [paymentDestinations,setPaymentDestinations]=useState([]);
const [selectedBillingCycle,setSelectedBillingCycle]=useState('');
               const [selectedPaymentDestinationId,setSelectedPaymentDestinationId]=useState('');
const [creatingPaymentRequest,setCreatingPaymentRequest]=useState(false);
// Pembayaran Premium Transfer Manual
               const [paymentRequestId,setPaymentRequestId]=useState('');
               const [paymentRequestDetails,setPaymentRequestDetails]=useState(null);
const [loadingPaymentRequest,setLoadingPaymentRequest]=useState(false);
const [uploadingPaymentReceipt,setUploadingPaymentReceipt]=useState(false);
               const [paymentReceiptFile,setPaymentReceiptFile]=useState(null);
const [paymentDestinationsLoading,setPaymentDestinationsLoading]=useState(false);
const [paymentDestinationsError,setPaymentDestinationsError]=useState('');
               const [showCustomerService,setShowCustomerService]=useState(false);              
const [startDate,setStartDate]=useState(() => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`;
});

const [endDate,setEndDate]=useState(() => {
  const now = new Date();
  const lastDay = new Date(now.getFullYear(), now.getMonth()+1, 0);
  return `${lastDay.getFullYear()}-${String(lastDay.getMonth()+1).padStart(2,'0')}-${String(lastDay.getDate()).padStart(2,'0')}`;
});

 const [mobileMenuOpen,setMobileMenuOpen]=useState(false);
 const [transactionCategoryFilter,setTransactionCategoryFilter]=useState('all');
 const [transactionTypeFilter,setTransactionTypeFilter]=useState('all');
 const [mfaVerified,setMfaVerified]=useState(false);
const [mfaChecking,setMfaChecking]=useState(false);
 const [mfaEnabled,setMfaEnabled]=useState(false);
const [colorTheme,setColorTheme]=useState(

() => localStorage.getItem('financepro-color-theme') || 'midnight-emerald'
);
useEffect(() => {
  localStorage.setItem('financepro-color-theme', colorTheme);
}, [colorTheme]);

  const [budgets,setBudgets]=useState([]);
 const [subscription,setSubscription]=useState(null);
 const [businessMembers,setBusinessMembers]=useState([]);
const [budgetLoading,setBudgetLoading]=useState(false);
const [budgetMonth,setBudgetMonth]=useState(
  new Date().toISOString().slice(0,7)
);
const [budgetForm,setBudgetForm]=useState({
  category_id:'',
  amount:'',
  budget_type:'recurring'
});
const [editingBudgetId,setEditingBudgetId]=useState(null);
 // TARGET KEUANGAN
const [goals,setGoals]=useState([]);
const [goalContributions,setGoalContributions]=useState([]);
const [goalForm,setGoalForm]=useState({
  title:'',
  description:'',
  target_amount:'',
  target_date:''
});
const [editingGoalId,setEditingGoalId]=useState(null);
const [goalContributionForm,setGoalContributionForm]=useState({
  amount:'',
  contribution_date:today(),
  note:''
});
const [editingGoalContributionId,setEditingGoalContributionId]=useState(null);
const [selectedGoalId,setSelectedGoalId]=useState(null);
const [banks,setBanks]=useState([]),[cats,setCats]=useState([]),[tx,setTx]=useState([]),[transfers,setTransfers]=useState([]),[users,setUsers]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState('');
const [errorType,setErrorType]=useState('error');
 const [isSaving,setIsSaving]=useState(false);
const [modal,setModal]=useState(''),[form,setForm]=useState({
  date:today(),
  amount:'',
  description:'',
  category_id:'',
  bank_id:'',
  from_bank_id:'',
  to_bank_id:'',
  note:'',
  username:'',
  password:'',
  full_name:'',
  role:'finance',
  permissions:{
    dashboard:true,
    banks:false,
    transactions:false,
    transfers:false,
    reports:false,
    settings:false,
    users:false
  }
});
               const [transactionProof,setTransactionProof]=useState(null);
const [transactionProofPreview,setTransactionProofPreview]=useState('');
 const [reportMonth,setReportMonth]=useState(
  new Date().toISOString().slice(0,7)
);
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[authMode,setAuthMode]=useState('login');
 const [mfaRequired,setMfaRequired]=useState(false);
const [mfaCode,setMfaCode]=useState('');
const [mfaFactorId,setMfaFactorId]=useState('');
const [mfaChallengeId,setMfaChallengeId]=useState('');
const [mfaQrCode,setMfaQrCode]=useState('');
const [mfaSecret,setMfaSecret]=useState('');
useEffect(() => {
  loadWhatsAppContact();
  loadPaymentDestinations();
}, []);
               const notify=(m,type='error')=>{
  setErrorType(type);
  setError(m);
  setTimeout(()=>setError(''),4000);
};
 const handleModalSubmit = async (e) => {
  if (isSaving) {
    e.preventDefault();
    return;
  }

  setIsSaving(true);

  try {
    if (
      modal==='income' ||
      modal==='expense' ||
      modal==='editTx'
    ) {
      await saveTx(e);
    } else if (modal==='transfer') {
      await saveTransfer(e);
    } else if (
      modal==='bank' ||
      modal==='editBank'
    ) {
      await saveBank(e);
    } else if (modal==='category') {
      await saveCat(e);
    } else if (modal==='editUser') {
      await updateUser(e);
    } else {
      await addUser(e);
    }
  } finally {
    setIsSaving(false);
  }
};
const exportBackup = () => {
const canUseBackup =
    isOwner ||
    (!membership && isPremium);
  if (!canUseBackup) {
    notify('Backup hanya tersedia untuk Owner dan Premium.');
    return;
  }

  const backupData = {
    application: 'FinancePro',
    version: '1.0',
    backupDate: new Date().toISOString(),
    userId: session?.user?.id,
    data: {
      banks,
      categories: cats,
      transactions: tx,
      transfers
    }
  };

  const json = JSON.stringify(backupData, null, 2);
  const blob = new Blob(
    [json],
    { type: 'application/json;charset=utf-8' }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  a.href = url;
  a.download = `FinancePro-Backup-${new Date().toISOString().slice(0,10)}.json`;

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  notify('Backup data berhasil dibuat.', 'success');
};
const restoreBackup = async (e) => {
const canUseBackup =
    isOwner ||
    (!membership && isPremium);
  if (!canUseBackup) {
    notify('Restore hanya tersedia untuk Owner dan Premium.');
    e.target.value = '';
    return;
  }

  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const backupData = JSON.parse(await file.text());

    if (!window.confirm(
      'Pulihkan data dari file backup ini? Data lama yang tidak ada di backup akan tetap dipertahankan.'
    )) {
      e.target.value = '';
      return;
    }

    const { data, error } = await sb.rpc(
      'restore_financepro_backup',
      { p_backup: backupData }
    );

    if (error) throw error;

    await load();

    notify(
      data?.message || 'Restore berhasil.',
      'success'
    );
  } catch (error) {
    notify('Restore gagal: ' + error.message);
  } finally {
    e.target.value = '';
  }
};
 // PEMERIKSAAN STATUS LOGIN
useEffect(()=>{
  if(!sb){
    setAuthLoading(false);
    return;
  }

  sb.auth.getSession().then(({data,error})=>{
    if(error){
      console.error('Gagal memeriksa sesi:',error);
    }

    setSession(data?.session || null);
    setAuthLoading(false);
  });

  const {data:{subscription}} = sb.auth.onAuthStateChange((_e,s)=>{
    setSession(s);
  });

  return ()=>subscription.unsubscribe();
},[]);

// PEMERIKSAAN STATUS AKUN UNTUK SEMUA METODE LOGIN
useEffect(() => {
  if (!session) {
    setGoogleCheckedUserId(null);
    return;
  }

  let cancelled = false;

  async function checkAccountAccess() {
    const userId = session.user.id;

    try {
      // Periksa status profil
      const { data: profile, error: profileError } = await sb
        .from('profiles')
        .select('is_active')
        .eq('id', userId)
        .maybeSingle();

      if (cancelled) return;

      if (profileError) throw profileError;

      if (!profile || profile.is_active !== true) {
        throw new Error(
          'Akun tidak aktif atau profil tidak ditemukan.'
        );
      }

      // Periksa riwayat keanggotaan Staff
      const { data: membership, error: membershipError } = await sb
        .from('business_members')
        .select('is_active')
        .eq('user_id', userId)
        .maybeSingle();

      if (cancelled) return;

      if (membershipError) throw membershipError;

      // Tolak Staff yang pernah dinonaktifkan
      if (membership && membership.is_active !== true) {
        throw new Error(
          'Akun Staff telah dinonaktifkan dan tidak dapat digunakan untuk login.'
        );
      }

      // Status akun sudah berhasil diverifikasi
      if (!cancelled) {
        setGoogleCheckedUserId(userId);
      }

    } catch (error) {
      console.error('PEMERIKSAAN STATUS AKUN GAGAL:', error);

      if (cancelled) return;

      // Tetap tutup akses jika pemeriksaan gagal
      try {
        await sb.auth.signOut();
      } catch (signOutError) {
        console.error('Gagal mengakhiri sesi:', signOutError);
      }

      if (cancelled) return;

      setSession(null);
      setGoogleCheckedUserId(null);
      setMfaRequired(false);
      setMfaVerified(false);

      notify(
        'Pemeriksaan keamanan akun gagal: ' + error.message
      );
    }
  }

  checkAccountAccess();

  return () => {
    cancelled = true;
  };
}, [session]);
 // PEMERIKSAAN MFA
useEffect(()=>{
  let cancelled = false;
 
async function checkMFA() {
  if (!session) {
    setMfaRequired(false);
    setMfaVerified(false);
    setMfaEnabled(false);
    setMfaFactorId('');
    setMfaChallengeId('');
    setMfaChecking(false);
    return;
  }

// Tunggu pemeriksaan status akun selesai
if (googleCheckedUserId !== session.user.id) {
  setMfaVerified(false);
  setMfaRequired(false);
  setMfaChecking(false);
  return;
}
  setMfaChecking(true);

    try {
      const {data:factors,error:factorsError} =
        await sb.auth.mfa.listFactors();

      if(factorsError) throw factorsError;
      if(cancelled) return;

      const factor = factors.totp.find(
        f => f.status === 'verified'
      );

      if(!factor){
        setMfaEnabled(false);
        setMfaRequired(false);
        setMfaVerified(true);
        setMfaFactorId('');
        setMfaChallengeId('');
        return;
      }

      setMfaEnabled(true);
      setMfaFactorId(factor.id);

      const {data,error} =
        await sb.auth.mfa.getAuthenticatorAssuranceLevel();

      if(error) throw error;
      if(cancelled) return;

      if(data.currentLevel === 'aal2'){
        setMfaRequired(false);
        setMfaVerified(true);
        setMfaChallengeId('');
        return;
      }

      if(data.nextLevel !== 'aal2'){
        throw new Error('Tingkat autentikasi 2FA tidak sesuai.');
      }

      const {data:challenge,error:challengeError} =
        await sb.auth.mfa.challenge({
          factorId:factor.id
        });

      if(challengeError) throw challengeError;
      if(cancelled) return;

      setMfaChallengeId(challenge.id);
      setMfaRequired(true);
      setMfaVerified(false);

    } catch(error) {
      if(!cancelled){
        setMfaRequired(true);
        setMfaVerified(false);
        notify('Pemeriksaan 2FA gagal: '+error.message);
      }
    } finally {
      if(!cancelled){
        setMfaChecking(false);
      }
    }
  }

  checkMFA();

  return ()=>{
    cancelled = true;
  };
},[session, googleCheckedUserId]);
 
async function load() {
  if (!sb || !session) return;

  setLoading(true);

  try {
   const { data: businessOwnerId, error: ownerError } =
  await sb.rpc('current_business_owner_id');

if (ownerError) {
  throw ownerError;
}

const subscriptionUserId = businessOwnerId || session.user.id;
const results = await Promise.all([
  sb.from('banks').select('*').order('name'),
  sb.from('categories').select('*').order('name'),
sb.from('transactions').select('*,banks(name),categories(name)').order('created_at', { ascending: false }),
sb.from('transfers').select('*,from_bank:banks!transfers_from_bank_id_fkey(name),to_bank:banks!transfers_to_bank_id_fkey(name)').order('created_at', { ascending: false }),
  sb.from('profiles').select('*'),
sb.from('business_members').select('*'),
sb.from('budgets').select('*'),
sb.from('financial_goals').select('*').order('created_at', { ascending: false }),
sb.from('goal_contributions').select('*').order('contribution_date', { ascending: false }),
sb.from('subscriptions').select('*').eq('user_id', subscriptionUserId).maybeSingle()
]);
const [
  bankResult,
  catResult,
  txResult,
  transferResult,
  userResult,
  businessMemberResult,
  budgetResult,
  goalsResult,
  contributionsResult,
  subscriptionResult
] = results;
    if (bankResult.error) {
      notify('Gagal memuat rekening bank: ' + bankResult.error.message);
    } else {
      setBanks(bankResult.data || []);
    }

    if (catResult.error) {
      notify('Gagal memuat kategori: ' + catResult.error.message);
    } else {
      setCats(catResult.data || []);
    }

    if (txResult.error) {
      notify('Gagal memuat transaksi: ' + txResult.error.message);
    } else {
      setTx(txResult.data || []);
    }

    if (transferResult.error) {
      notify('Gagal memuat transfer: ' + transferResult.error.message);
    } else {
      setTransfers(transferResult.data || []);
    }

    if (userResult.error) {
      notify('Gagal memuat pengguna: ' + userResult.error.message);
    } else {
      setUsers(userResult.data || []);
    }
if (businessMemberResult.error) {
  console.error('MEMBERSHIP ERROR:', businessMemberResult.error);
  notify('Gagal memuat keanggotaan bisnis: ' + businessMemberResult.error.message);
} else {
  console.log('MEMBERSHIP DATA:', businessMemberResult.data);
  setBusinessMembers(businessMemberResult.data || []);
}
   if (budgetResult.error) {
  notify('Gagal memuat anggaran: ' + budgetResult.error.message);
} else {
  setBudgets(budgetResult.data || []);
}
    if (goalsResult.error) {
  notify('Gagal memuat target keuangan: ' + goalsResult.error.message);
} else {
  setGoals(goalsResult.data || []);
}

if (contributionsResult.error) {
  notify('Gagal memuat kontribusi target: ' + contributionsResult.error.message);
} else {
  setGoalContributions(contributionsResult.data || []);
}
if (subscriptionResult.error) {
  notify('Gagal memuat langganan: ' + subscriptionResult.error.message);
  setSubscription(null);
} else {
  setSubscription(subscriptionResult.data || null);
}
  } catch (err) {
    notify('Terjadi kesalahan saat memuat data: ' + err.message);
  } finally {
    setLoading(false);
  }
}
 useEffect(()=>{load()},[session]);


useEffect(() => {
  if (!session?.user?.id) return;

  const userId = session.user.id;

  // 1. Memantau aktivasi Premium
  const subscriptionChannel = sb
    .channel(`premium-subscription-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'subscriptions',
        filter: `user_id=eq.${userId}`
      },
      (payload) => {
        console.log('REALTIME PREMIUM EVENT:', payload);

        const updated = payload.new;
        if (!updated?.user_id) return;

        const wasPremiumActive =
          subscription?.plan === 'premium' &&
          subscription?.status === 'active' &&
          (
            !subscription?.current_period_end ||
            new Date(subscription.current_period_end).getTime() > Date.now()
          );

        const isPremiumActive =
          updated.plan === 'premium' &&
          updated.status === 'active' &&
          (
            !updated.current_period_end ||
            new Date(updated.current_period_end).getTime() > Date.now()
          );

        setSubscription(updated);

        if (!wasPremiumActive && isPremiumActive) {
          const billingLabel =
            updated.billing_cycle === 'monthly'
              ? 'Bulanan'
              : 'Tahunan';

          notify(
            `Terima kasih, aktivasi Premium ${billingLabel} telah berhasil.`,
            'success'
          );
        }
      }
    )
    .subscribe((status, error) => {
      console.log('STATUS REALTIME PREMIUM:', status);
      if (error) console.error(error);
    });

  // 2. Memantau status permintaan pembayaran
  const paymentChannel = sb
    .channel(`premium-payment-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'premium_payment_requests',
        filter: `user_id=eq.${userId}`
      },
      async (payload) => {
        console.log('REALTIME PAYMENT EVENT:', payload);

        const requestId =
          payload.new?.id || payload.old?.id;

        if (requestId) {
          await loadPaymentRequestDetails(requestId);
        }

        if (payload.new?.status === 'approved') {
          console.log('Pembayaran Premium telah disetujui.');
        }
      }
    )
    .subscribe((status, error) => {
      console.log('STATUS REALTIME PAYMENT:', status);
      if (error) console.error(error);
    });

  return () => {
    sb.removeChannel(subscriptionChannel);
    sb.removeChannel(paymentChannel);
  };
}, [session, subscription]);

useEffect(() => {
  if (!session?.user?.id || !sb) return;

  let refreshTimer;

  const dataChannel = sb
    .channel(`business-data-realtime-${session.user.id}`);

  const tables = [
    'banks',
    'categories',
    'transactions',
    'transfers',
    'budgets',
    'financial_goals',
    'goal_contributions'
  ];

  tables.forEach((table) => {
    dataChannel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table
      },
      (payload) => {
        console.log('REALTIME BUSINESS DATA:', table, payload);

        clearTimeout(refreshTimer);

        refreshTimer = setTimeout(() => {
          load();
        }, 500);
      }
    );
  });

  dataChannel.subscribe((status, error) => {
    console.log('STATUS REALTIME BUSINESS DATA:', status);
    if (error) console.error(error);
  });

  return () => {
    clearTimeout(refreshTimer);
    sb.removeChannel(dataChannel);
  };
}, [session]);



async function login(e) {
  e.preventDefault();

  if (!sb) return;

  if (authMode === 'signup') {
    const username = String(email || '')
      .trim()
      .toLowerCase();

    // Validasi username
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
      notify(
        'Username harus 3–30 karakter dan hanya boleh menggunakan huruf, angka, titik, garis bawah, atau tanda hubung.'
      );
      return;
    }

    if (!password || password.length < 6) {
      notify('Password minimal 6 karakter.');
      return;
    }

    const signupEmail = `${username}@financepro-rndyprtma.vercel.app`;

const { error } = await sb.auth.signUp({
  email: signupEmail,
  password
});
    if (error) {
      notify(error.message);
    } else {
notify('Pendaftaran berhasil. Silakan login menggunakan Username dan Password.', 'success');
    }

  } else {
    const loginId = String(email || '').trim().toLowerCase();

const loginEmail = loginId.includes('@')
  ? loginId
  : `${loginId}@financepro-rndyprtma.vercel.app`;

let { data, error } = await sb.auth.signInWithPassword({
  email: loginEmail,
  password
});

// Jika username baru gagal, coba format akun lama
if (error && !loginId.includes('@')) {
  const oldLoginEmail = `${loginId}@users.financepro.invalid`;

  const oldResult = await sb.auth.signInWithPassword({
    email: oldLoginEmail,
    password
  });

  data = oldResult.data;
  error = oldResult.error;
}
    if (error) {
      const message = error.message?.toLowerCase() || '';

      if (
        message.includes('invalid login credentials') ||
        message.includes('user not found')
      ) {
        notify('User belum terdaftar, silakan daftar terlebih dahulu.');
      } else {
        notify(error.message);
      }

      return;
    }

    // Periksa apakah akun pernah terdaftar sebagai Staff
    const { data: membership, error: membershipError } = await sb
      .from('business_members')
      .select('is_active')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (membershipError) {
      await sb.auth.signOut();
      notify('Gagal memverifikasi status akun. Silakan coba kembali.');
      return;
    }

    // Tolak Staff yang sudah dinonaktifkan
    if (membership && membership.is_active === false) {
      await sb.auth.signOut();
      notify('Akun Staff telah dinonaktifkan oleh Owner dan tidak dapat digunakan untuk login.');
      return;
    }
  }
}

 
async function loginWithGoogle() {
  if (!sb) return;

  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  });

  if (error) {
    notify('Gagal login dengan Google: ' + error.message);
  }
}



async function saveTx(e) {
  e.preventDefault();

  const amount = Number(form.amount);
const oldProofPath = modal === 'editTx'
  ? (form.original_proof_path || '')
  : '';
  
  if (modal === 'editTx' && !form.id) {
    return notify('ID transaksi tidak ditemukan. Perubahan dibatalkan.');
  }

  if (!amount || amount <= 0) {
    return notify('Nominal harus lebih dari nol.');
  }

  if (!form.bank_id) {
    return notify('Silakan pilih rekening bank.');
  }

  if (!form.category_id) {
    return notify('Silakan pilih kategori.');
  }

  if (
    transactionProof &&
    (
      transactionProof.type !== 'image/jpeg' ||
      transactionProof.size > 5 * 1024 * 1024
    )
  ) {
    return notify('Lampiran harus JPG/JPEG dengan ukuran maksimal 5 MB.');
  }

  const selectedBank = banks.find(
    b => b.id === form.bank_id
  );

  if (!selectedBank?.user_id) {
    return notify('Pemilik rekening tidak ditemukan.');
  }

  const data = {
    user_id: selectedBank.user_id,
    transaction_date: form.date,
    description: form.description,
    amount,
    type: form.type,
    bank_id: form.bank_id,
    category_id: form.category_id
  };

  let transactionId = form.id;
  let result;

  if (transactionId) {
    const { user_id, ...updateData } = data;

    result = await sb
      .from('transactions')
      .update(updateData)
      .eq('id', transactionId);
  } else {
    result = await sb
      .from('transactions')
      .insert(data)
      .select('id')
      .single();

    if (!result.error) {
      transactionId = result.data.id;
    }
  }

  if (result.error) {
    return notify('Gagal menyimpan: ' + result.error.message);
  }

let newProofPath = form.proof_path || oldProofPath;
  
  // Upload foto baru jika dipilih
  if (transactionProof) {
    const filePath =
      `${selectedBank.user_id}/${transactionId}/${Date.now()}.jpg`;

    const uploadResult = await sb.storage
      .from('transaction-proofs')
      .upload(filePath, transactionProof, {
        contentType: 'image/jpeg',
        upsert: false
      });

    if (uploadResult.error) {
      return notify(
        'Transaksi tersimpan, tetapi upload foto gagal: ' +
        uploadResult.error.message
      );
    }

    newProofPath = filePath;
  } else if (modal === 'editTx' && !form.proof_path) {
    // Foto lama dihapus melalui tombol X
    newProofPath = '';
  }

  // Simpan alamat bukti terbaru
  if (newProofPath !== oldProofPath) {
    const updateProof = await sb
      .from('transactions')
      .update({
        proof_path: newProofPath || null
      })
      .eq('id', transactionId);

    if (updateProof.error) {
      return notify(
        'Gagal memperbarui alamat bukti: ' +
        updateProof.error.message
      );
    }

    // Hapus file lama setelah alamat baru berhasil disimpan
    if (oldProofPath) {
      const removeResult = await sb.storage
        .from('transaction-proofs')
        .remove([oldProofPath]);

      if (removeResult.error) {
        console.error(
          'Gagal menghapus file bukti lama:',
          removeResult.error
        );
      }
    }
  }

  setTransactionProof(null);
  setTransactionProofPreview('');
  setModal('');

  await load();

  notify(
    form.id
      ? 'Transaksi berhasil diperbarui.'
      : 'Transaksi berhasil disimpan.',
    'success'
  );
}

async function saveGoal(e) {
  e.preventDefault();

  const amount = Number(goalForm.target_amount);

  if (!goalForm.title.trim()) {
    return notify('Nama target wajib diisi.');
  }

  if (!amount || amount <= 0) {
    return notify('Nominal target harus lebih dari nol.');
  }

  const ownerId = membership
    ? await sb.rpc('current_business_owner_id')
    : { data: session.user.id, error: null };

  if (ownerId.error || !ownerId.data) {
    return notify('Gagal menentukan pemilik target keuangan.');
  }

  const data = {
    user_id: ownerId.data,
    created_by: session.user.id,
    title: goalForm.title.trim(),
    description: goalForm.description.trim() || null,
    target_amount: amount,
    target_date: goalForm.target_date || null
  };

  const result = editingGoalId
    ? await sb
        .from('financial_goals')
        .update(data)
        .eq('id', editingGoalId)
    : await sb
        .from('financial_goals')
        .insert(data);

  if (result.error) {
    return notify('Gagal menyimpan target: ' + result.error.message);
  }

  await load();

  setGoalForm({
    title: '',
    description: '',
    target_amount: '',
    target_date: ''
  });

  setEditingGoalId(null);

  notify(
    editingGoalId
      ? 'Target berhasil diperbarui.'
      : 'Target berhasil dibuat.',
    'success'
  );
}

async function deleteGoal(goal) {
  if (!window.confirm(
    `Yakin ingin menghapus target "${goal.title}" beserta riwayat kontribusinya?`
  )) {
    return;
  }

  const { error } = await sb
    .from('financial_goals')
    .delete()
    .eq('id', goal.id);

  if (error) {
    return notify(
      'Gagal menghapus target: ' + error.message
    );
  }

  await load();

  notify('Target berhasil dihapus.', 'success');
}
async function deleteGoalContribution(contribution) {
  if (!window.confirm(
    'Yakin ingin menghapus kontribusi ini?'
  )) {
    return;
  }

  const { error } = await sb
    .from('goal_contributions')
    .delete()
    .eq('id', contribution.id);

  if (error) {
    return notify(
      'Gagal menghapus kontribusi: ' + error.message
    );
  }

  await load();

  notify('Kontribusi berhasil dihapus.', 'success');
}
  
async function saveGoalContribution(e) {
  e.preventDefault();

  const amount = Number(goalContributionForm.amount);

  if (!selectedGoalId) {
    return notify('Silakan pilih target keuangan.');
  }

  if (!amount || amount <= 0) {
    return notify('Nominal kontribusi harus lebih dari nol.');
  }

  const data = {
    goal_id: selectedGoalId,
    amount,
    contribution_date:
      goalContributionForm.contribution_date || today(),
    note: goalContributionForm.note.trim() || null
  };

  let result;

  if (editingGoalContributionId) {
    result = await sb
      .from('goal_contributions')
      .update(data)
      .eq('id', editingGoalContributionId);
  } else {
    result = await sb
      .from('goal_contributions')
      .insert({
        ...data,
        created_by: session.user.id
      });
  }

  if (result.error) {
    return notify(
      'Gagal menyimpan kontribusi: ' + result.error.message
    );
  }

  await load();

  setGoalContributionForm({
    amount: '',
    contribution_date: today(),
    note: ''
  });

  setEditingGoalContributionId(null);
  setSelectedGoalId(null);

  notify(
    editingGoalContributionId
      ? 'Kontribusi berhasil diperbarui.'
      : 'Kontribusi berhasil ditambahkan.',
    'success'
  );
}
               
async function saveBudget(e) {
  e.preventDefault();

  const amount = Number(budgetForm.amount);

  if (!budgetForm.category_id) {
    return notify('Silakan pilih kategori pengeluaran.');
  }

  if (!amount || amount <= 0) {
    return notify('Nominal anggaran harus lebih dari nol.');
  }

  const category = cats.find(
    c => c.id === budgetForm.category_id
  );

  if (!category || category.type !== 'expense') {
    return notify('Kategori harus berupa kategori pengeluaran.');
  }

  const budgetDate =
    budgetForm.budget_type === 'monthly'
      ? `${budgetMonth}-01`
      : null;

  const data = {
    user_id: category.user_id,
   category_id: budgetForm.category_id,
    amount,
    budget_type: budgetForm.budget_type,
    budget_month: budgetDate
  };

  let existingQuery = sb
    .from('budgets')
    .select('id')
    .eq('category_id', budgetForm.category_id)
    .eq('budget_type', budgetForm.budget_type);

  if (budgetDate) {
    existingQuery = existingQuery.eq(
      'budget_month',
      budgetDate
    );
  }

  const { data: existing, error: findError } =
    await existingQuery.maybeSingle();

  if (findError) {
    return notify('Gagal memeriksa anggaran: ' + findError.message);
  }

const result = editingBudgetId
  ? await sb
      .from('budgets')
      .update(data)
      .eq('id', editingBudgetId)
  : existing
    ? await sb
        .from('budgets')
        .update(data)
        .eq('id', existing.id)
    : await sb
        .from('budgets')
        .insert(data);
  if (result.error) {
    notify('Gagal menyimpan anggaran: ' + result.error.message);
} else {
    const wasEditing = Boolean(editingBudgetId);

    await load();

    setBudgetForm({
      category_id: '',
      amount: '',
      budget_type: 'recurring'
    });

    setEditingBudgetId(null);

    notify(
      wasEditing
        ? 'Anggaran berhasil diperbarui.'
        : 'Anggaran berhasil disimpan.',
      'success'
    );
}
}

async function deleteBudget(budget) {
  const confirmed = window.confirm(
    'Apakah kamu yakin ingin menghapus anggaran ini?'
  );

  if (!confirmed) return;

  const { data: deletedRows, error } = await sb
    .from('budgets')
    .delete()
    .eq('id', budget.id)
    .select('id');

  if (error) {
    return notify('Gagal menghapus anggaran: ' + error.message);
  }

  if (!deletedRows?.length) {
    return notify('Anggaran tidak terhapus. Periksa izin akses Anda.');
  }
  if (editingBudgetId === budget.id) {
    setEditingBudgetId(null);
    setBudgetForm({
      category_id: '',
      amount: '',
      budget_type: 'recurring'
    });
  }

  await load();
  notify('Anggaran berhasil dihapus.', 'success');
}

function editBudget(budget) {
  setEditingBudgetId(budget.id);

  setBudgetForm({
    category_id: budget.category_id,
    amount: String(budget.amount),
    budget_type: budget.budget_type
  });

  if (budget.budget_month) {
    setBudgetMonth(
      String(budget.budget_month).slice(0,7)
    );
  }

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

async function saveTransfer(e) {
  e.preventDefault();

  const amount = Number(form.amount);

  if (!amount || amount <= 0) {
    return notify('Nominal transfer harus lebih dari nol.');
  }

  if (!form.from_bank_id || !form.to_bank_id) {
    return notify('Silakan pilih rekening asal dan tujuan.');
  }

  if (form.from_bank_id === form.to_bank_id) {
    return notify('Rekening asal dan tujuan tidak boleh sama.');
  }

  const isEdit = !!form.id;

  const { error } = isEdit
    ? await sb.rpc('update_bank_transfer', {
        p_transfer_id: form.id,
        p_from_bank_id: form.from_bank_id,
        p_to_bank_id: form.to_bank_id,
        p_amount: amount,
        p_transfer_date: form.date,
        p_note: form.note
      })
    : await sb.rpc('make_bank_transfer', {
        p_from_bank_id: form.from_bank_id,
        p_to_bank_id: form.to_bank_id,
        p_amount: amount,
        p_transfer_date: form.date,
        p_note: form.note
      });

  if (error) {
    notify('Gagal menyimpan transfer: ' + error.message);
  } else {
    setModal('');
    await load();
notify(
  isEdit
    ? 'Transfer berhasil diperbarui.'
    : 'Transfer berhasil dilakukan.',
  'success'
);
  }
}
 function editTransfer(t) {
  open('transfer', {
    id: t.id,
    date: t.transfer_date,
    amount: t.amount,
    from_bank_id: t.from_bank_id,
    to_bank_id: t.to_bank_id,
    note: t.note || ''
  });
}
function editBank(b) {
  open('editBank', {
    id: b.id,
    name: b.name,
    initial_balance: b.initial_balance ?? 0
  });
}
 

async function deleteTransfer(t) {
  const fromBank = banks.find(b => b.id === t.from_bank_id);
  const toBank = banks.find(b => b.id === t.to_bank_id);

  const confirmed = window.confirm(
    'KONFIRMASI HAPUS TRANSFER\n\n' +
    'Tanggal: ' + (t.transfer_date || '-') + '\n' +
    'Dari: ' + (fromBank?.name || '-') + '\n' +
    'Ke: ' + (toBank?.name || '-') + '\n' +
    'Nominal: ' + money(t.amount) + '\n\n' +
    'Transfer ini akan dihapus. Lanjutkan?'
  );

  if (!confirmed) return;

  const { error } = await sb.rpc('delete_bank_transfer', {
    p_transfer_id: t.id
  });

  if (error) {
    notify('Gagal menghapus transfer: ' + error.message);
    return;
  }

  await load();
notify('Transfer berhasil dihapus.', 'success');
}
 
async function startMFAEnrollment() {
  setMfaChecking(true);
  try {
   const { data: checkData, error: checkError } =
      await sb.auth.mfa.listFactors();

    console.log('HASIL PEMERIKSAAN MFA:', checkData);
    console.log('ERROR MFA:', checkError);
   
    // Periksa faktor 2FA yang sudah ada
    const { data: factorsData, error: factorsError } =
      await sb.auth.mfa.listFactors();

    if (factorsError) throw factorsError;

    const existingFactor = factorsData.totp.find(
      f => f.friendly_name === 'FinancePro Authenticator'
    );

    // Jika sudah aktif, jangan membuat faktor baru
    if (existingFactor?.status === 'verified') {
      setMfaFactorId(existingFactor.id);
      setMfaEnabled(true);
      setMfaQrCode('');
notify('2FA sudah aktif pada akun ini.', 'success');
     return;
    }

    // Hapus faktor lama yang belum terverifikasi
    if (existingFactor) {
      const { error: removeError } =
        await sb.auth.mfa.unenroll({
          factorId: existingFactor.id
        });

      if (removeError) throw removeError;
    }

    // Buat faktor 2FA baru
    const { data, error } = await sb.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: `FinancePro Authenticator ${Date.now()}`
    });

    if (error) throw error;

    setMfaFactorId(data.id);
    setMfaQrCode(data.totp.qr_code);
    setMfaSecret(data.totp.secret);

    const { data: challenge, error: challengeError } =
      await sb.auth.mfa.challenge({
        factorId: data.id
      });

    if (challengeError) throw challengeError;

    setMfaChallengeId(challenge.id);

notify('QR Code 2FA berhasil dibuat. Silakan pindai.', 'success');

  } catch(error) {
    notify('Gagal mengaktifkan 2FA: ' + error.message);
  } finally {
    setMfaChecking(false);
  }
}
async function disableMFA() {
  const confirmed = window.confirm(
    'Apakah Anda yakin ingin menonaktifkan verifikasi 2FA pada akun ini?'
  );

  if (!confirmed) return;

  try {
    const { error } = await sb.auth.mfa.unenroll({
      factorId: mfaFactorId
    });

    if (error) throw error;

    setMfaEnabled(false);
    setMfaRequired(false);
    setMfaVerified(true);
    setMfaFactorId('');
    setMfaChallengeId('');
    setMfaQrCode('');
    setMfaSecret('');
    setMfaCode('');

notify('2FA berhasil dinonaktifkan.', 'success');

  } catch(error) {
    notify('Gagal menonaktifkan 2FA: ' + error.message);
  } finally {
    setMfaChecking(false);
  }
}
 
async function verifyMFA(e) {
  e.preventDefault();

  if (!session || googleCheckedUserId !== session.user.id) {
    notify('Pemeriksaan akses akun belum selesai.');
    return;
  }

  if (mfaChecking) return;

  if (!mfaFactorId || !mfaChallengeId || !mfaCode) {
    notify('Kode verifikasi belum lengkap.');
    return;
  }

  setMfaChecking(true);

  try {
    const { error } = await sb.auth.mfa.verify({
      factorId: mfaFactorId,
      challengeId: mfaChallengeId,
      code: mfaCode.trim()
    });

    if (error) throw error;

    setMfaRequired(false);
    setMfaVerified(true);
    setMfaCode('');

    notify('Verifikasi 2FA berhasil.', 'success');

  } catch (error) {
    notify('Kode 2FA salah atau kedaluwarsa: ' + error.message);
  } finally {
    setMfaChecking(false);
  }
}

async function confirmMFAEnrollment(e) {
  e.preventDefault();

  if (!session || googleCheckedUserId !== session.user.id) {
    notify('Pemeriksaan akses akun belum selesai.');
    return;
  }

  if (mfaChecking) return;

  if (!mfaCode || !mfaFactorId || !mfaChallengeId) {
    notify('Lengkapi kode verifikasi terlebih dahulu.');
    return;
  }

  setMfaChecking(true);

  try {
    const { error } = await sb.auth.mfa.verify({
      factorId: mfaFactorId,
      challengeId: mfaChallengeId,
      code: mfaCode.trim()
    });

    if (error) throw error;

    setMfaQrCode('');
    setMfaSecret('');
    setMfaCode('');
    setMfaRequired(false);
    setMfaVerified(true);
    setMfaEnabled(true);

    notify('2FA berhasil diaktifkan!', 'success');

  } catch (error) {
    notify('Verifikasi gagal: ' + error.message);
  } finally {
    setMfaChecking(false);
  }
}


async function saveBank(e) {
  e.preventDefault();

  const name = (form.name || '').trim();
  const initial_balance = Number(form.initial_balance || 0);

  if (!Number.isFinite(initial_balance) || initial_balance < 0) {
    notify('Saldo awal tidak valid.');
    return;
  }

  // MODE EDIT SALDO AWAL
  if (modal === 'editBank') {
    const { error } = await sb.rpc('update_bank_initial_balance', {
      p_bank_id: form.id,
      p_new_initial_balance: initial_balance
    });

    if (error) {
      notify('Gagal memperbarui saldo awal: ' + error.message);
      return;
    }

    setModal('');
    await load();
notify('Saldo awal rekening berhasil diperbarui.', 'success');
   return;
  }

  // MODE TAMBAH REKENING BARU
  if (!name) {
    notify('Nama bank wajib diisi.');
    return;
  }

  const duplicate = banks.some(
    b => b.name.trim().toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    notify('Nama bank tersebut sudah terdaftar.');
    return;
  }

  const { data: ownerId, error: ownerError } =
    await sb.rpc('current_business_owner_id');

  if (ownerError) {
    return notify('Gagal memeriksa pemilik rekening: ' + ownerError.message);
  }

  const { error } = await sb.from('banks').insert({
    user_id: ownerId || session.user.id,
    name,
    initial_balance,
    balance: initial_balance
  });
  if (error) {
    notify('Gagal menyimpan bank: ' + error.message);
  } else {
    setModal('');
notify('Rekening bank berhasil ditambahkan.', 'success');
   await load();
  }
}

 
async function saveCat(e) {
  e.preventDefault();

  const name = (form.name || '').trim();
  const type = form.type;

  if (!name) {
    notify('Nama kategori wajib diisi.');
    return;
  }

  if (!['income', 'expense'].includes(type)) {
    notify('Jenis kategori tidak valid.');
    return;
  }

  if (!sb) {
    notify('Koneksi Supabase belum tersedia.');
    return;
  }

  const duplicate = cats.some(
    c =>
      c.type === type &&
      c.name.trim().toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    notify('Kategori tersebut sudah terdaftar.');
    return;
  }

  const { data: ownerId, error: ownerError } =
    await sb.rpc('current_business_owner_id');

  if (ownerError) {
    notify('Gagal memeriksa pemilik kategori: ' + ownerError.message);
    return;
  }

  const { data, error } = await sb
    .from('categories')
    .insert({
      user_id: ownerId || session.user.id,
      name,
      type
    })
    .select()
    .single();
  if (error) {
    notify('Gagal menyimpan kategori: ' + error.message);
    return;
  }

  setCats(prev => [...prev, data]);
  setModal('');
notify('Kategori "' + name + '" berhasil disimpan.', 'success');
} 

 
async function deleteBank(id, name) {
  const confirmed = window.confirm(
    'Apakah Anda yakin ingin menghapus rekening "' + name + '"?'
  );

  if (!confirmed) return;

  const { data: deletedRows, error } = await sb
    .from('banks')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    notify(
      'Rekening tidak dapat dihapus. Mungkin masih digunakan dalam transaksi atau transfer. Detail: ' +
      error.message
    );
    return;
  }

  if (!deletedRows?.length) {
    notify('Rekening tidak terhapus. Periksa izin akses Anda.');
    return;
  }
  setBanks(prev => prev.filter(b => b.id !== id));
notify('Rekening "' + name + '" berhasil dihapus.', 'success');
}

async function deleteCat(id, name) {
  const confirmed = window.confirm(
    'Apakah Anda yakin ingin menghapus kategori "' + name + '"?'
  );

  if (!confirmed) return;

  const { data: deletedRows, error } = await sb
    .from('categories')
    .delete()
    .eq('id', id)
    .select('id');
  if (error) {
    notify(
      'Kategori tidak dapat dihapus. Mungkin masih digunakan dalam transaksi. Detail: ' +
      error.message
    );
    return;
  }
  if (!deletedRows?.length) {
    notify('Kategori tidak terhapus. Periksa izin akses Anda.');
    return;
  }
  setCats(prev => prev.filter(c => c.id !== id));
  notify('Kategori "' + name + '" berhasil dihapus.');
}

const filtered = useMemo(() => tx.filter(t => {
  const date = t.transaction_date;
  if (!date) return false;

  const d = new Date(date + 'T00:00:00');
  const now = new Date();

  // Filter cepat: Bulan ini
  if (period === 'month') {
    if (
      d.getMonth() !== now.getMonth() ||
      d.getFullYear() !== now.getFullYear()
    ) return false;
  }

  // Filter cepat: Bulan lalu
  if (period === 'last') {
    const lastMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    if (
      d.getMonth() !== lastMonth.getMonth() ||
      d.getFullYear() !== lastMonth.getFullYear()
    ) return false;
  }

  // Filter cepat: Tahun ini
  if (period === 'year') {
    if (d.getFullYear() !== now.getFullYear()) return false;
  }

  // Filter cepat: Semua tahun terpilih
  if (period === 'all') {
    if (d.getFullYear() !== Number(year)) return false;
  }

  // Tanggal manual mempersempit periode
  if (startDate && date < startDate) return false;
  if (endDate && date > endDate) return false;

  return true;
}), [tx, period, year, startDate, endDate]);

 
 const income=filtered.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount),0),expense=filtered.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount),0),balance=banks.reduce((s,b)=>s+Number(b.balance),0);
 
const dashboardIncomeCategoryTotals = cats
  .filter(c => c.type === 'income')
  .map(c => ({
    id: c.id,
    name: c.name,
    total: filtered
      .filter(t => t.type === 'income' && t.category_id === c.id)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  }))
  .filter(c => c.total > 0)
  .sort((a, b) => b.total - a.total);

const dashboardExpenseCategoryTotals = cats
  .filter(c => c.type === 'expense')
  .map(c => ({
    id: c.id,
    name: c.name,
    total: filtered
      .filter(t => t.type === 'expense' && t.category_id === c.id)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  }))
  .filter(c => c.total > 0)
  .sort((a, b) => b.total - a.total);

const dashboardDonutColors = [
  '#e8c16a',
  '#8fa9c7',
  '#91b8a0',
  '#c69bb5',
  '#d69a82',
  '#9c9bc7',
  '#a8aaa8',
  '#c2b18c'
];

const dashboardDonutGradient = (items) => {
  const total = items.reduce((sum, item) => sum + item.total, 0);

  if (!total) return 'conic-gradient(var(--border) 0deg 360deg)';

  let current = 0;

  const stops = items.map((item, index) => {
    const start = current;
    current += (item.total / total) * 360;

    return `${dashboardDonutColors[index % dashboardDonutColors.length]} ${start}deg ${current}deg`;
  });

  return `conic-gradient(${stops.join(', ')})`;
};

 const chart=Array.from({length:12},(_,i)=>{let a=tx.filter(t=>new Date(t.transaction_date+'T00:00:00').getFullYear()===Number(year)&&new Date(t.transaction_date+'T00:00:00').getMonth()===i);return{month:['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][i],income:a.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount),0),expense:a.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount),0)}}).filter((_,i)=>period==='all'||period==='year'||(period==='month'&&i===new Date().getMonth())||(period==='last'&&i===(new Date().getMonth()+11)%12));
 const annualChart = Array.from({length:12},(_,i)=>{
  const a = tx.filter(t =>
    new Date(t.transaction_date+'T00:00:00').getFullYear() === Number(year) &&
    new Date(t.transaction_date+'T00:00:00').getMonth() === i
  );

  return {
    month:['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][i],
    income:a
      .filter(t=>t.type==='income')
      .reduce((s,t)=>s+Number(t.amount||0),0),
    expense:a
      .filter(t=>t.type==='expense')
      .reduce((s,t)=>s+Number(t.amount||0),0)
  };
});

const editUser = (u) => {
  const member = businessMembers.find(
    m => m.user_id === u.id
  );

  setForm({
    id: u.id,
    full_name: u.full_name || '',
    username: u.username || '',
    password: '',
    role: u.role || 'finance',
    permissions: member?.permissions || {}
  });

  setModal('editUser');
};

async function addUser(e) {
  e.preventDefault();

  const { data, error } = await sb.functions.invoke('manage-users-', {
    body: {
      username: form.username,
      password: form.password,
      full_name: form.full_name,
      role: form.role,
      permissions: form.permissions || {}
    }
  });

if (error || data?.error) {
  let message = data?.error || error?.message || 'Terjadi kesalahan.';

  if (error?.context) {
    try {
      const detail = await error.context.json();
      message = detail.error || JSON.stringify(detail);
    } catch (e) {
      message = error.message;
    }
  }

  notify(message);
  return;
}
  setModal('');
notify('Pengguna berhasil ditambahkan.', 'success');
 await load();
}

async function updateUser(e) {
  e.preventDefault();

  const { data, error } = await sb.functions.invoke('manage-users-', {
    body: {
      action: 'update',
      user_id: form.id,
      username: form.username,
      full_name: form.full_name,
      password: form.password,
      role: form.role,
      permissions: form.permissions || {}
    }
  });

  if (error || data?.error) {
    let message = data?.error || error?.message || 'Gagal memperbarui pengguna.';

    if (error?.context) {
      try {
        const detail = await error.context.json();
        message = detail.error || message;
      } catch (e) {}
    }

    notify(message);
    return;
  }

  setModal('');
notify('Hak akses pengguna berhasil diperbarui.', 'success');
 await load();
}


async function deleteUser(userId, userName) {
  const confirmed = window.confirm(
    `Apakah Anda yakin ingin menonaktifkan pengguna "${userName}"?`
  );

  if (!confirmed) return;

  const { data, error } = await sb.functions.invoke('manage-users-', {
    body: {
      action: 'delete',
      user_id: userId
    }
  });

  if (error || data?.error) {
    let message = data?.error || error?.message || 'Gagal menonaktifkan pengguna.';

    if (error?.context) {
      try {
        const detail = await error.context.json();
        message = detail.error || message;
      } catch (e) {}
    }

    notify(message);
    console.error('Detail penghapusan pengguna:', error, data);
    return;
  }

  notify('Pengguna berhasil dinonaktifkan.', 'success');
  await load();
}


const open=(m,extra={})=>{
  setTransactionProof(null);
  setTransactionProofPreview('');

  setForm({
    date:today(),
    amount:'',
    description:'',
    type:m==='income'||m==='expense'?m:'',
    category_id:'',
    bank_id:'',
    from_bank_id:'',
    to_bank_id:'',
    note:'',
    ...extra
  });

  setModal(m);
};
 


const editTx = async (t) => {
  open('editTx', {
    id: t.id,
    date: t.transaction_date,
    amount: t.amount,
    description: t.description || '',
    type: t.type,
    category_id: t.category_id || '',
    bank_id: t.bank_id || '',
    proof_path: t.proof_path || '',
    original_proof_path: t.proof_path || ''
  });

  setTransactionProof(null);
  setTransactionProofPreview('');

  if (t.proof_path) {
    const { data, error } = await sb.storage
      .from('transaction-proofs')
      .createSignedUrl(t.proof_path, 3600);

    if (error) {
      notify('Gagal menampilkan lampiran: ' + error.message);
    } else {
      setTransactionProofPreview(data.signedUrl);
    }
  }
};

const deleteTx = async (t) => {
  const confirmDelete = window.confirm(
    'KONFIRMASI HAPUS TRANSAKSI\n\n' +
    'Tanggal: ' + t.transaction_date + '\n' +
    'Keterangan: ' + t.description + '\n' +
    'Nominal: ' + money(t.amount) + '\n\n' +
    'Transaksi ini akan dihapus secara permanen. Lanjutkan?'
  );

  if (!confirmDelete) return;
  const { data: deletedRows, error } = await sb
    .from('transactions')
    .delete()
    .eq('id', t.id)
    .select('id');

  if (error) {
    notify('Gagal menghapus transaksi: ' + error.message);
  } else if (!deletedRows?.length) {
    notify('Transaksi tidak terhapus. Periksa izin akses Anda.');
  } else {
    await load();
notify('Transaksi berhasil dihapus.', 'success');
  }
};

if(authLoading || (session && mfaChecking)){
  return (
    <div className="premium-loading">
      <div className="loading-brand">
        <span className="loading-logo">F</span>
        <div>
          <b>FINANCE<span>PRO</span></b>
          <small>{authLoading ? 'MEMUAT APLIKASI' : 'MEMERIKSA KEAMANAN'}</small>
        </div>
      </div>

      <div className="loading-spinner"></div>
      <p>Mohon tunggu sebentar...</p>
    </div>
  );
}

if(session && mfaRequired){
  return (
    <div className="auth">
      <div className="authbox">
        <div className="brand">
          <span className="brandicon">F</span>
          <div>
            <b>FINANCE<span>PRO</span></b>
            <small>VERIFIKASI KEAMANAN</small>
          </div>
        </div>

        <h1>Verifikasi 2FA</h1>
        <p>Masukkan kode 6 digit dari aplikasi Google Authenticator atau Microsoft Authenticator.</p>

        <form onSubmit={verifyMFA}>
          <input
            type="text"
            placeholder="Masukkan kode 6 digit"
            value={mfaCode}
            onChange={e=>setMfaCode(e.target.value)}
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength="6"
            required
          />

          <button className="primary wide" disabled={mfaChecking}>
            Verifikasi
          </button>
        </form>
      </div>
    </div>
  );
}
// Tunggu pemeriksaan status akun
if (
  session &&
  googleCheckedUserId !== session.user.id
) {
  return (
    <div className="loading-screen">
      <div className="loading-logo">F</div>
      <div className="loading-spinner"></div>
      <p>MEMERIKSA AKSES AKUN...</p>
    </div>
  );
}
const articles = [
{
  id: 1,
  category: 'Perencanaan Keuangan',
author: 'Redaksi FinancePro',
publishedAt: '29 Desember 2026',
updatedAt: '29 Desember 2026',
seoTitle: 'Cara Mengatur Keuangan Pribadi bagi Pemula | FinancePro',
metaDescription: 'Pelajari cara mengatur keuangan pribadi, membuat anggaran bulanan, mengelola pengeluaran, dan membangun kebiasaan finansial yang sehat.',
  title: 'Cara Mengatur Keuangan Pribadi bagi Pemula',
    excerpt: 'Pelajari cara mengatur pemasukan, pengeluaran, dan anggaran bulanan agar kondisi keuangan lebih terkontrol.',
    sections: [
      {
        heading: 'Mengapa Mengatur Keuangan Itu Penting?',
        paragraphs: [
          'Mengatur keuangan pribadi merupakan langkah penting untuk menjaga kestabilan finansial. Dengan pengelolaan yang baik, kita dapat mengetahui ke mana uang digunakan dan menentukan prioritas kebutuhan.',
          'Tanpa perencanaan, pengeluaran kecil yang dilakukan berulang kali dapat membuat uang cepat habis.'
        ]
      },
      {
        heading: 'Kenali Pemasukan dan Pengeluaran',
        paragraphs: [
          'Mulailah dengan menghitung seluruh pemasukan, seperti gaji, usaha, atau sumber pendapatan lainnya.',
          'Selanjutnya, catat pengeluaran rutin dan tidak rutin. Pisahkan kebutuhan pokok, kewajiban, tabungan, dan pengeluaran hiburan.'
        ]
      },
      {
        heading: 'Buat Anggaran Bulanan',
        paragraphs: [
          'Tentukan batas pengeluaran berdasarkan kemampuan keuangan. Salah satu metode yang dapat dicoba adalah membagi pendapatan untuk kebutuhan, keinginan, dan tabungan.',
          'Sesuaikan pembagian tersebut dengan kondisi dan tanggung jawab masing-masing.'
        ]
      },
      {
  heading: 'Evaluasi Keuangan Secara Berkala',
  paragraphs: [
    'Periksa catatan keuangan setiap minggu atau akhir bulan. Evaluasi membantu mengetahui pengeluaran yang perlu dikurangi dan target yang perlu diperbaiki.'
  ]
},
{
  heading: 'Contoh Membuat Anggaran Bulanan',
  paragraphs: [
    'Misalnya, seseorang memiliki penghasilan Rp5.000.000 per bulan. Ia dapat mulai menyusun anggaran dengan membagi pendapatan untuk kebutuhan pokok, tabungan, transportasi, dan kebutuhan pribadi.',
    'Sebagai contoh, Rp2.500.000 dialokasikan untuk kebutuhan pokok, Rp1.000.000 untuk tabungan dan dana darurat, Rp750.000 untuk transportasi, serta Rp750.000 untuk kebutuhan lainnya.',
    'Pembagian tersebut hanya contoh. Setiap orang perlu menyesuaikan anggaran berdasarkan penghasilan, tanggungan, dan biaya hidup masing-masing.'
  ]
}
]
},
{
        id: 2,
    category: 'Menabung',
    author: 'Redaksi FinancePro',
publishedAt: '29 Desember 2026',
updatedAt: '29 Desember 2026',
  seoTitle: 'Cara Membangun Kebiasaan Menabung | FinancePro',
metaDescription: 'Pelajari cara menabung secara konsisten, menentukan target tabungan, dan mengatur penghasilan agar tujuan keuangan lebih mudah tercapai.',
    title: 'Cara Membangun Kebiasaan Menabung',
    excerpt: 'Pelajari langkah sederhana untuk membangun kebiasaan menabung secara konsisten.',
    sections: [
      {
        heading: 'Mulai dari Jumlah Kecil',
        paragraphs: [
          'Menabung tidak harus dimulai dengan jumlah besar. Sisihkan sejumlah uang yang realistis sesuai kemampuan dan lakukan secara konsisten.'
        ]
      },
      {
        heading: 'Tentukan Tujuan Tabungan',
        paragraphs: [
          'Buat tujuan yang jelas, misalnya untuk pendidikan, membeli kebutuhan tertentu, atau membangun dana darurat.',
          'Tujuan yang terukur dapat membantu menjaga motivasi dalam menabung.'
        ]
      },
      {
        heading: 'Sisihkan Uang di Awal',
        paragraphs: [
'Usahakan menyisihkan tabungan setelah menerima penghasilan, bukan hanya menunggu sisa uang pada akhir bulan.'
        ]
      },
      {
        heading: 'Pantau Perkembangan Tabungan',
        paragraphs: [
          'Catat jumlah uang yang berhasil disisihkan dan evaluasi perkembangannya secara berkala.'
        ]
      },
      {
        heading: 'Contoh Target Menabung Setiap Bulan',
        paragraphs: [
          'Misalnya, seseorang ingin mengumpulkan tabungan sebesar Rp6.000.000 dalam satu tahun. Untuk mencapai target tersebut, ia perlu menyisihkan Rp500.000 setiap bulan.',
          'Jika jumlah tersebut terasa berat, target dapat disesuaikan. Menabung Rp250.000 setiap bulan selama satu tahun tetap dapat menghasilkan simpanan sebesar Rp3.000.000.',
          'Konsistensi lebih penting daripada memaksakan jumlah tabungan yang tidak sesuai kemampuan. Evaluasi target secara berkala agar kebiasaan menabung dapat dipertahankan.'
        ]
      }
    ]
  },
  {
    id: 3,
    category: 'Pencatatan Keuangan',
    author: 'Redaksi FinancePro',
publishedAt: '29 Desember 2026',
updatedAt: '29 Desember 2026',
    seoTitle: 'Cara Mencatat Pemasukan dan Pengeluaran | FinancePro',
metaDescription: 'Panduan mencatat pemasukan dan pengeluaran harian agar arus kas, saldo, dan kondisi keuangan pribadi lebih mudah dipantau.',
    title: 'Cara Mencatat Pemasukan dan Pengeluaran',
    excerpt: 'Ketahui manfaat pencatatan transaksi dan cara memulainya agar arus keuangan lebih mudah dipantau.',
    sections: [
      {
        heading: 'Mengapa Transaksi Perlu Dicatat?',
        paragraphs: [
          'Pencatatan transaksi membantu memberikan gambaran tentang kondisi keuangan. Kita dapat mengetahui jumlah pemasukan, pengeluaran, dan perubahan saldo.'
        ]
      },
      {
        heading: 'Catat Setiap Transaksi',
        paragraphs: [
          'Biasakan mencatat transaksi sesegera mungkin setelah terjadi. Tuliskan tanggal, nominal, kategori, dan keterangan transaksi.'
        ]
      },
      {
        heading: 'Gunakan Kategori Pengeluaran',
        paragraphs: [
          'Kelompokkan pengeluaran seperti makanan, transportasi, tempat tinggal, pendidikan, dan kebutuhan lainnya agar lebih mudah dianalisis.'
        ]
      },
     {
  heading: 'Periksa Laporan Keuangan',
  paragraphs: [
    'Gunakan catatan transaksi untuk mengevaluasi pengeluaran dan membandingkan kondisi keuangan dari satu bulan ke bulan berikutnya.'
  ]
},
{
  heading: 'Contoh Pencatatan Transaksi Harian',
  paragraphs: [
    'Misalnya, pada tanggal 5 Desember seseorang menerima gaji sebesar Rp5.000.000. Pada hari yang sama, ia membayar kebutuhan belanja sebesar Rp150.000 dan transportasi sebesar Rp50.000.',
    'Setiap transaksi tersebut sebaiknya dicatat berdasarkan tanggal, jenis transaksi, kategori, nominal, dan keterangannya. Dengan demikian, total pemasukan dan pengeluaran dapat diketahui dengan lebih mudah.',
    'Sebagai contoh, jika total pemasukan Rp5.000.000 dan total pengeluaran Rp200.000, maka sisa dana dari transaksi tersebut adalah Rp4.800.000. Perhitungan ini belum memperhitungkan transaksi lainnya.'
  ]
}
    ]
  },
  {
    id: 4,
    category: 'Dana Darurat',
    author: 'Redaksi FinancePro',
publishedAt: '29 Desember 2026',
updatedAt: '29 Desember 2026',
    seoTitle: 'Dana Darurat: Pengertian dan Cara Menyiapkannya | FinancePro',
metaDescription: 'Pelajari fungsi dana darurat, cara menghitung target simpanan, dan langkah menyiapkannya untuk menghadapi kebutuhan tidak terduga.',
    title: 'Dana Darurat: Pengertian dan Cara Menyiapkannya',
    excerpt: 'Kenali fungsi dana darurat dan langkah membangunnya untuk menghadapi kebutuhan tidak terduga.',
    sections: [
      {
        heading: 'Apa Itu Dana Darurat?',
        paragraphs: [
          'Dana darurat adalah simpanan khusus yang disiapkan untuk menghadapi kejadian tidak terduga, seperti kehilangan pekerjaan, kebutuhan kesehatan, atau perbaikan penting.'
        ]
      },
      {
        heading: 'Tentukan Target Dana Darurat',
        paragraphs: [
          'Target dana darurat dapat disesuaikan dengan pengeluaran bulanan, jumlah tanggungan, kestabilan pendapatan, dan kondisi pribadi.',
          'Sebagai gambaran, sebagian orang menargetkan dana sebesar beberapa bulan pengeluaran pokok.'
        ]
      },
      {
        heading: 'Sisihkan Secara Bertahap',
        paragraphs: [
          'Jika belum mampu mengumpulkan dana dalam jumlah besar, mulailah dengan menyisihkan uang secara rutin sesuai kemampuan.'
        ]
      },
      {
  heading: 'Pisahkan dari Uang Harian',
  paragraphs: [
    'Simpan dana darurat secara terpisah agar tidak mudah digunakan untuk kebutuhan konsumtif sehari-hari. Pastikan dana tersebut tetap mudah diakses saat diperlukan.'
  ]
},
{
  heading: 'Contoh Menghitung Target Dana Darurat',
  paragraphs: [
    'Misalnya, seseorang memiliki pengeluaran pokok sebesar Rp3.000.000 setiap bulan. Jika ia ingin menyiapkan dana darurat untuk kebutuhan selama tiga bulan, target yang perlu dikumpulkan adalah Rp9.000.000.',
    'Bagi seseorang dengan penghasilan tidak tetap atau tanggungan keluarga, target dana darurat dapat dipertimbangkan lebih besar sesuai kebutuhan dan risiko yang dihadapi.',
    'Jika belum memiliki dana tersebut, mulailah dengan menyisihkan uang secara rutin. Misalnya Rp500.000 setiap bulan hingga target tercapai.',
    'Dana darurat sebaiknya digunakan untuk kondisi mendesak dan kebutuhan penting yang tidak dapat diperkirakan sebelumnya, bukan untuk belanja rutin atau keinginan konsumtif.'
  ]
}
    ]
  },
  {
    id: 5,
    category: 'Literasi Keuangan',
    author: 'Redaksi FinancePro',
publishedAt: '29 Desember 2026',
updatedAt: '29 Desember 2026',
    seoTitle: 'Kesalahan Mengelola Keuangan yang Sering Dilakukan | FinancePro',
metaDescription: 'Kenali kesalahan umum dalam mengelola keuangan pribadi dan pelajari langkah praktis untuk memperbaiki kebiasaan finansial.',
    title: 'Kesalahan Mengelola Keuangan yang Sering Dilakukan',
    excerpt: 'Pelajari beberapa kesalahan umum dalam mengelola uang dan cara memperbaikinya.',
    sections: [
      {
        heading: 'Tidak Membuat Anggaran',
        paragraphs: [
          'Tanpa anggaran, pengeluaran dapat berjalan tanpa perencanaan. Mulailah membuat batas pengeluaran sesuai pendapatan.'
        ]
      },
      {
        heading: 'Mengabaikan Pencatatan Transaksi',
        paragraphs: [
          'Tidak mencatat transaksi membuat kita sulit mengetahui kebiasaan pengeluaran. Biasakan mencatat setiap pemasukan dan pengeluaran.'
        ]
      },
      {
        heading: 'Tidak Menyiapkan Dana Darurat',
        paragraphs: [
          'Kebutuhan mendadak dapat mengganggu keuangan jika tidak ada dana cadangan. Sisihkan tabungan khusus secara bertahap.'
        ]
      },
      {
  heading: 'Tidak Melakukan Evaluasi',
  paragraphs: [
    'Periksa kondisi keuangan secara rutin agar kesalahan pengelolaan dapat diketahui dan diperbaiki lebih awal.'
  ]
},
{
  heading: 'Cara Memperbaiki Kebiasaan Keuangan',
  paragraphs: [
    'Langkah pertama adalah mengenali kebiasaan yang membuat pengeluaran sulit dikendalikan. Periksa kembali transaksi selama satu bulan untuk mengetahui pengeluaran yang sebenarnya dapat dikurangi.',
    'Selanjutnya, buat anggaran yang realistis, tentukan prioritas kebutuhan, dan sisihkan sebagian pendapatan untuk tabungan serta dana darurat.',
    'Lakukan evaluasi setiap akhir bulan. Jika ada target yang belum tercapai, cari penyebabnya dan sesuaikan rencana keuangan tanpa memaksakan kemampuan.',
    'Perubahan kebiasaan keuangan membutuhkan waktu. Mulailah dari langkah sederhana dan lakukan secara konsisten agar pengelolaan uang menjadi lebih teratur.'
  ]
}
    ]
  }
];
// Setelah akun lolos, lanjutkan pemeriksaan MFA
if (session && !mfaVerified) {
  return <div className="center">Menyiapkan keamanan akun…</div>;
}
               
if (!session && showTermsPage) return (
  <div style={{
    minHeight:'100vh',
    background:'#080e1b',
    color:'#f1f5f9',
    padding:'40px 24px',
    fontFamily:'inherit'
  }}>
    <div style={{
      maxWidth:'850px',
      margin:'auto'
    }}>
      <button
        className="secondary"
        onClick={()=>setShowTermsPage(false)}
      >
        ← Kembali ke Beranda
      </button>

      <h1 style={{
        marginTop:'35px',
        color:'#38bdf8'
      }}>
        Syarat dan Ketentuan FinancePro
      </h1>

      <p style={{color:'#94a3b8',lineHeight:'1.8'}}>
        Terakhir diperbarui: 29 Desember 2026
      </p>

      <div style={{
        color:'#cbd5e1',
        lineHeight:'1.9',
        fontSize:'14px'
      }}>

        <p>
          Selamat datang di FinancePro. Dengan mengakses atau
          menggunakan layanan FinancePro, Anda menyatakan telah
          membaca dan menyetujui Syarat dan Ketentuan ini.
        </p>

        <h2>1. Tentang Layanan</h2>
        <p>
          FinancePro merupakan aplikasi pengelolaan keuangan
          yang menyediakan fitur pencatatan pemasukan,
          pengeluaran, rekening, transfer, anggaran, dan
          laporan keuangan pribadi maupun pengelolaan bisnis
          sesuai fitur akun yang tersedia.
        </p>

        <h2>2. Pendaftaran dan Akun</h2>
        <ul>
          <li>Pengguna wajib memberikan informasi akun yang benar.</li>
          <li>Pengguna bertanggung jawab menjaga username dan password.</li>
          <li>Pengguna bertanggung jawab atas aktivitas melalui akunnya.</li>
          <li>Pengguna tidak diperkenankan menyalahgunakan layanan.</li>
        </ul>

        <h2>3. Paket Gratis dan Premium</h2>
        <p>
          FinancePro menyediakan paket Gratis dan Premium
          dengan perbedaan fitur serta batas penggunaan.
          Fitur dan ketentuan paket dapat berubah sesuai
          kebijakan pengembangan layanan.
        </p>
        <p>
          Paket Premium dapat menggunakan sistem pembayaran
          yang diinformasikan melalui aplikasi. Aktivasi
          dilakukan setelah pembayaran diverifikasi dan
          disetujui oleh pihak FinancePro.
        </p>

        <h2>4. Penggunaan Data Keuangan</h2>
        <p>
          Pengguna bertanggung jawab atas keakuratan data
          keuangan yang dimasukkan. FinancePro menyediakan
          alat pencatatan dan pemantauan, bukan layanan
          konsultasi atau rekomendasi investasi profesional.
        </p>

        <h2>5. Penggunaan yang Dilarang</h2>
        <p>Pengguna dilarang:</p>
        <ul>
          <li>Menggunakan layanan untuk aktivitas melanggar hukum.</li>
          <li>Mencoba mengakses akun atau data milik pengguna lain tanpa izin.</li>
          <li>Mengganggu keamanan atau operasional aplikasi.</li>
          <li>Menyalahgunakan fitur atau hak akses yang diberikan.</li>
        </ul>

        <h2>6. Ketersediaan Layanan</h2>
        <p>
          FinancePro berupaya menjaga layanan tetap tersedia.
          Namun, gangguan, pemeliharaan, pembaruan, atau
          kendala dari penyedia infrastruktur dapat menyebabkan
          layanan tidak tersedia sementara.
        </p>

        <h2>7. Pembatasan Tanggung Jawab</h2>
        <p>
          FinancePro tidak menjamin bahwa seluruh layanan
          selalu bebas dari gangguan atau kesalahan. Pengguna
          disarankan menyimpan salinan data penting dan
          memeriksa kembali informasi sebelum mengambil
          keputusan keuangan.
        </p>

        <h2>8. Perubahan Ketentuan</h2>
        <p>
          FinancePro dapat memperbarui Syarat dan Ketentuan
          ini sesuai perkembangan layanan dan ketentuan yang
          berlaku. Versi terbaru akan ditampilkan pada halaman ini.
        </p>

        <h2>9. Hubungi Kami</h2>
        <p>
          Untuk pertanyaan mengenai Syarat dan Ketentuan,
          silakan hubungi FinancePro melalui WhatsApp:
        </p>
        <p>
          <a
            href="https://wa.me/6281367953872"
            target="_blank"
            rel="noopener noreferrer"
            style={{color:'#38bdf8'}}
          >
            0813-6795-3872
          </a>
        </p>

      </div>
    </div>
  </div>
);

  if (!session && showPrivacyPage) return (
  <div style={{
    minHeight:'100vh',
    background:'#080e1b',
    color:'#f1f5f9',
    padding:'40px 24px',
    fontFamily:'inherit'
  }}>
    <div style={{
      maxWidth:'850px',
      margin:'auto'
    }}>
      <button
        className="secondary"
        onClick={()=>setShowPrivacyPage(false)}
      >
        ← Kembali ke Beranda
      </button>

      <h1 style={{
        marginTop:'35px',
        color:'#38bdf8'
      }}>
        Kebijakan Privasi FinancePro
      </h1>

      <p style={{color:'#94a3b8',lineHeight:'1.8'}}>
        Terakhir diperbarui: 29 Desember 2026
      </p>

<div style={{color:'#cbd5e1',lineHeight:'1.9',fontSize:'14px'}}>

  <p>
    FinancePro menghargai privasi pengguna. Kebijakan ini
    menjelaskan bagaimana informasi dikumpulkan, digunakan,
    disimpan, dan dilindungi ketika Anda menggunakan layanan
    FinancePro.
  </p>

  <h2>1. Informasi yang Kami Kelola</h2>
  <p>
    Informasi yang dapat diproses meliputi username, alamat
    email apabila diberikan, informasi profil, serta informasi
    autentikasi yang diperlukan untuk mengelola akun.
  </p>
  <p>
    FinancePro juga menyimpan data yang dimasukkan pengguna,
    seperti rekening, pemasukan, pengeluaran, transfer,
    kategori transaksi, anggaran, dan informasi terkait
    pengelolaan keuangan.
  </p>

  <h2>2. Penggunaan Informasi</h2>
  <p>Informasi digunakan untuk:</p>
  <ul>
    <li>Menyediakan dan menjalankan fitur FinancePro.</li>
    <li>Mengelola akun dan proses autentikasi pengguna.</li>
    <li>Menampilkan catatan dan laporan keuangan.</li>
    <li>Menjaga keamanan serta mencegah penyalahgunaan layanan.</li>
    <li>Memberikan bantuan ketika pengguna menghubungi kami.</li>
  </ul>

  <h2>3. Penyimpanan dan Layanan Pihak Ketiga</h2>
  <p>
    FinancePro menggunakan layanan Supabase untuk mendukung
    autentikasi dan penyimpanan data aplikasi. Data dapat
    diproses melalui infrastruktur penyedia layanan tersebut
    sesuai konfigurasi dan kebijakan privasi mereka.
  </p>
  <p>
    FinancePro tidak menjual data keuangan pribadi pengguna
    kepada pihak lain.
  </p>

  <h2>4. Keamanan Informasi</h2>
  <p>
    FinancePro menerapkan mekanisme keamanan aplikasi dan
    pengaturan akses untuk membantu melindungi akun serta
    data pengguna. Fitur verifikasi dua langkah (2FA) juga
    tersedia untuk meningkatkan keamanan akun.
  </p>
  <p>
    Meskipun demikian, tidak ada sistem elektronik yang
    dapat menjamin keamanan secara mutlak.
  </p>

  <h2>5. Hak dan Tanggung Jawab Pengguna</h2>
  <p>
    Pengguna bertanggung jawab menjaga kerahasiaan kredensial
    akun dan memastikan informasi yang dimasukkan benar.
    Pengguna juga dapat menghubungi FinancePro apabila
    membutuhkan bantuan terkait informasi akun dan data mereka.
  </p>

  <h2>6. Perubahan Kebijakan</h2>
  <p>
    Kebijakan Privasi ini dapat diperbarui sewaktu-waktu
    untuk menyesuaikan perkembangan fitur, layanan, maupun
    ketentuan yang berlaku. Perubahan akan ditampilkan
    melalui halaman ini.
  </p>

  <h2>7. Hubungi Kami</h2>
  <p>
    Apabila memiliki pertanyaan mengenai Kebijakan Privasi
    atau pengelolaan data, silakan hubungi FinancePro melalui:
  </p>
  <p>
    WhatsApp:
    <a
      href="https://wa.me/6281367953872"
      target="_blank"
      rel="noopener noreferrer"
      style={{color:'#38bdf8'}}
    >
      0813-6795-3872
    </a>
  </p>

</div>
    </div>
  </div>
);  
               if (!session && selectedArticle) return (
  <div style={{
    minHeight:'100vh',
    background:'#080e1b',
    color:'#f1f5f9',
    padding:'40px 24px'
  }}>
    <div style={{
      maxWidth:'850px',
      margin:'auto'
    }}>
<button
  className="secondary"
  onClick={() => {
    window.history.pushState({}, '', '/');
    setSelectedArticle(null);
  }}
>
  ← Kembali ke Beranda
</button>
      <p style={{
        color:'#38bdf8',
        marginTop:'35px',
        fontSize:'13px'
      }}>
        {selectedArticle.category}
      </p>

      <h1 style={{
        fontSize:'32px',
        lineHeight:'1.4',
        color:'#f1f5f9'
      }}>
        {selectedArticle.title}
      </h1>
<div style={{
  display:'flex',
  flexWrap:'wrap',
  gap:'15px',
  color:'#94a3b8',
  fontSize:'13px',
  marginTop:'15px',
  marginBottom:'20px'
}}>
  <span>
    Penulis: {selectedArticle.author}
  </span>

  <span>
    Dipublikasikan: {selectedArticle.publishedAt}
  </span>

  <span>
    Diperbarui: {selectedArticle.updatedAt}
  </span>
</div>
      <p style={{
        color:'#94a3b8',
        lineHeight:'1.8',
        marginBottom:'35px'
      }}>
        {selectedArticle.excerpt}
      </p>

      {selectedArticle.sections.map((section,index)=>(
        <div key={index} style={{marginBottom:'30px'}}>
          <h2 style={{
            color:'#38bdf8',
            fontSize:'21px'
          }}>
            {section.heading}
          </h2>

          {section.paragraphs.map((paragraph,i)=>(
            <p key={i} style={{
              color:'#cbd5e1',
              fontSize:'15px',
              lineHeight:'1.9'
            }}>
              {paragraph}
            </p>
          ))}
        </div>
      ))}
    </div>
  </div>
);
if (!session && !showLogin) return (
  <div style={{
    minHeight:'100vh',
    background:'#080e1b',
    color:'#f1f5f9',
    fontFamily:'inherit'
  }}>
    <header style={{
      maxWidth:'1100px',
      margin:'auto',
      padding:'24px',
      display:'flex',
      justifyContent:'space-between',
      alignItems:'center'
    }}>
      <div className="brand">
        <span className="brandicon">F</span>
        <div>
          <b>FINANCE<span>PRO</span></b>
          <small>SMART FINANCIAL MANAGEMENT</small>
        </div>
      </div>
<div style={{
  display:'flex',
  alignItems:'center',
  gap:'10px'
}}>
  {whatsappEnabled && whatsappPhone && (
    <a
      href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent('Halo FinancePro, saya membutuhkan bantuan.')}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Customer Service WhatsApp"
      title="Hubungi Customer Service"
      style={{
        width:'42px',
        height:'42px',
        borderRadius:'50%',
        background:'#25D366',
        color:'#fff',
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        textDecoration:'none'
      }}
    >
      <Headset size={21}/>
    </a>
  )}

  <button className="primary" onClick={()=>setShowLogin(true)}>
    Masuk
  </button>
</div>
    </header>

    <main style={{
      maxWidth:'1000px',
      margin:'auto',
      padding:'65px 24px',
      textAlign:'center'
    }}>
      <p style={{color:'#38bdf8',fontWeight:'700'}}>
        KELOLA KEUANGAN LEBIH MUDAH
      </p>

      <h1 style={{
        fontSize:'clamp(32px,6vw,56px)',
        lineHeight:'1.2',
        margin:'20px 0'
      }}>
        Kendali Keuangan Pribadi dalam Satu Dashboard
      </h1>

      <p style={{
        color:'#94a3b8',
        fontSize:'17px',
        lineHeight:'1.8',
        maxWidth:'700px',
        margin:'auto'
      }}>
        FinancePro membantu Anda mencatat pemasukan,
        pengeluaran, mengelola rekening, dan memantau
        laporan keuangan dengan lebih praktis.
      </p>

      <button
        className="primary"
        style={{marginTop:'30px',padding:'14px 30px'}}
        onClick={()=>setShowLogin(true)}
      >
        Mulai Sekarang
      </button>

      <section style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',
        gap:'20px',
        marginTop:'75px',
        textAlign:'left'
      }}>
        {[
          ['Pencatatan Transaksi','Catat pemasukan dan pengeluaran dengan mudah.'],
          ['Manajemen Rekening','Pantau saldo dan kelola rekening bank.'],
          ['Laporan Keuangan','Lihat ringkasan dan perkembangan keuangan.'],
          ['Keamanan Akun','Dilengkapi pengaturan keamanan dan verifikasi 2FA.']
        ].map(([title,description])=>(
          <div key={title} style={{
            background:'#111c2e',
            border:'1px solid #263449',
            borderRadius:'14px',
            padding:'24px'
          }}>
            <h3 style={{color:'#38bdf8'}}>{title}</h3>
            <p style={{
              color:'#94a3b8',
              lineHeight:'1.7',
              fontSize:'14px'
            }}>{description}</p>
          </div>
        ))}
      </section>
   <section style={{
  marginTop:'75px',
  maxWidth:'1000px',
  marginLeft:'auto',
  marginRight:'auto',
  textAlign:'left'
}}>
  <h2 style={{
    textAlign:'center',
    fontSize:'28px',
    color:'#f1f5f9',
    marginBottom:'12px'
  }}>
    Artikel Edukasi Keuangan
  </h2>

  <p style={{
    color:'#94a3b8',
    textAlign:'center',
    fontSize:'14px',
    lineHeight:'1.8',
    marginBottom:'30px'
  }}>
    Temukan informasi dan panduan praktis untuk
    membantu mengelola keuangan dengan lebih baik.
  </p>

  <div style={{
    display:'grid',
    gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',
    gap:'20px'
  }}>
    {articles.map(article => (
      <div
        key={article.id}
        style={{
          background:'#111c2e',
          border:'1px solid #263449',
          borderRadius:'14px',
          padding:'22px',
          display:'flex',
          flexDirection:'column'
        }}
      >
        <span style={{
          color:'#38bdf8',
          fontSize:'12px',
          marginBottom:'12px'
        }}>
          {article.category}
        </span>

        <h3 style={{
          color:'#f1f5f9',
          fontSize:'17px',
          lineHeight:'1.6',
          margin:'0 0 12px'
        }}>
          {article.title}
        </h3>

        <p style={{
          color:'#94a3b8',
          fontSize:'13px',
          lineHeight:'1.8',
          flex:1
        }}>
          {article.excerpt}
        </p>

        <button
          className="secondary"
onClick={() => {
  const slug = article.title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

  window.history.pushState(
    {},
    '',
    `/artikel/${slug}`
  );

  setSelectedArticle(article);
}}
          style={{marginTop:'15px'}}
        >
          Baca Selengkapnya →
        </button>
      </div>
    ))}
  </div>
</section>   
<section style={{
  marginTop:'75px',
  maxWidth:'900px',
  marginLeft:'auto',
  marginRight:'auto',
  textAlign:'left'
}}>
  <h2 style={{
    textAlign:'center',
    fontSize:'28px',
    color:'#f1f5f9',
    marginBottom:'25px'
  }}>
    Tentang FinancePro
  </h2>

  <p style={{
    color:'#94a3b8',
    fontSize:'15px',
    lineHeight:'1.9',
    textAlign:'center'
  }}>
    FinancePro merupakan aplikasi pengelolaan keuangan
    pribadi yang dikembangkan untuk membantu masyarakat
    mengatur keuangan secara lebih praktis, terstruktur,
    dan mudah dipantau dalam satu platform.
  </p>

  <p style={{
    color:'#94a3b8',
    fontSize:'15px',
    lineHeight:'1.9',
    textAlign:'center'
  }}>
    Melalui FinancePro, pengguna dapat mencatat pemasukan,
    pengeluaran, mengelola rekening, melakukan transfer,
    menyusun anggaran, serta melihat laporan keuangan
    untuk membantu memahami kondisi keuangan mereka.
  </p>

  <div style={{
    display:'grid',
    gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',
    gap:'18px',
    marginTop:'30px'
  }}>
    <div style={{
      background:'#111c2e',
      border:'1px solid #263449',
      borderRadius:'14px',
      padding:'22px'
    }}>
      <h3 style={{color:'#38bdf8'}}>
        Visi Kami
      </h3>
      <p style={{
        color:'#94a3b8',
        fontSize:'14px',
        lineHeight:'1.8'
      }}>
        Menjadi platform pengelolaan keuangan yang
        membantu masyarakat membangun kebiasaan
        finansial yang lebih baik.
      </p>
    </div>

    <div style={{
      background:'#111c2e',
      border:'1px solid #263449',
      borderRadius:'14px',
      padding:'22px'
    }}>
      <h3 style={{color:'#38bdf8'}}>
        Misi Kami
      </h3>
      <p style={{
        color:'#94a3b8',
        fontSize:'14px',
        lineHeight:'1.8'
      }}>
        Menyediakan alat pencatatan dan pemantauan
        keuangan yang praktis, mudah digunakan,
        serta dapat membantu pengambilan keputusan
        keuangan sehari-hari.
      </p>
    </div>

    <div style={{
      background:'#111c2e',
      border:'1px solid #263449',
      borderRadius:'14px',
      padding:'22px'
    }}>
      <h3 style={{color:'#38bdf8'}}>
        Komitmen Kami
      </h3>
      <p style={{
        color:'#94a3b8',
        fontSize:'14px',
        lineHeight:'1.8'
      }}>
        Terus mengembangkan fitur dan pengalaman
        pengguna dengan memperhatikan kemudahan
        penggunaan serta keamanan akun.
      </p>
    </div>
  </div>

  <p style={{
    color:'#64748b',
    fontSize:'13px',
    textAlign:'center',
    marginTop:'25px',
    lineHeight:'1.8'
  }}>
    FinancePro dikembangkan oleh Rendy Pratama
    sebagai solusi pengelolaan keuangan digital.
  </p>
</section>

<section style={{
  marginTop:'70px',
  maxWidth:'750px',
  marginLeft:'auto',
  marginRight:'auto',
  textAlign:'left'
}}>
  <h2 style={{
    textAlign:'center',
    fontSize:'28px',
    marginBottom:'30px'
  }}>
    Pertanyaan Umum tentang FinancePro
  </h2>

  {[
    [
      'Apa itu FinancePro?',
      'FinancePro adalah aplikasi pengelolaan keuangan pribadi untuk membantu mencatat pemasukan, pengeluaran, dan memantau kondisi keuangan.'
    ],
    [
      'Apakah FinancePro dapat mencatat pemasukan dan pengeluaran?',
      'Ya. FinancePro menyediakan fitur pencatatan transaksi pemasukan dan pengeluaran.'
    ],
    [
      'Apakah FinancePro menyediakan laporan keuangan?',
      'Ya. Anda dapat melihat ringkasan dan laporan keuangan untuk membantu memantau kondisi keuangan.'
    ],
    [
      'Apakah data keuangan saya aman?',
      'FinancePro menyediakan sistem autentikasi akun dan fitur keamanan tambahan berupa verifikasi dua faktor atau 2FA.'
    ],
    [
      'Bagaimana cara menggunakan FinancePro?',
      'Tekan tombol Masuk untuk masuk ke akun Anda. Jika belum memiliki akun, gunakan pilihan pendaftaran pada halaman login.'
    ]
  ].map(([question,answer])=>(
    <details style={{
      background:'#111c2e',
      border:'1px solid #263449',
      borderRadius:'12px',
      padding:'18px',
      marginBottom:'12px'
    }} key={question}>
      <summary style={{
        cursor:'pointer',
        fontWeight:'600',
        color:'#f1f5f9'
      }}>
        {question}
      </summary>
      <p style={{
        color:'#94a3b8',
        fontSize:'14px',
        lineHeight:'1.8',
        marginBottom:0
      }}>
        {answer}
      </p>
    </details>
  ))}
</section>
  
<footer style={{
  marginTop:'75px',
  padding:'25px',
  color:'#64748b',
  fontSize:'12px',
  textAlign:'center',
  borderTop:'1px solid #263449'
}}>
  <div style={{
    display:'flex',
    justifyContent:'center',
    flexWrap:'wrap',
    gap:'20px',
    marginBottom:'18px'
  }}>
    <a
      href="#kebijakan-privasi"
      onClick={(e)=>{
        e.preventDefault();
        setShowPrivacyPage(true);
  }}
      style={{color:'#94a3b8'}}
>
      Kebijakan Privasi
    </a>
<a
  href="#syarat-ketentuan"
  onClick={(e)=>{
    e.preventDefault();
    setShowTermsPage(true);
  }}
  style={{color:'#94a3b8'}}
>
  Syarat dan Ketentuan
</a>
    <a
      href="https://wa.me/6281367953872?text=Halo%20FinancePro%2C%20saya%20membutuhkan%20bantuan."
      target="_blank"
      rel="noopener noreferrer"
      style={{color:'#94a3b8'}}
    >
      Hubungi Kami
    </a>
  </div>

  © {new Date().getFullYear()} FinancePro. All rights reserved.
</footer>
    </main>
  </div>
);

if(!session)return (
  <div className="auth">
    <div className="authbox">
      <div className="brand">
        <span className="brandicon">F</span>
        <div>
          <b>FINANCE<span>PRO</span></b>
          <small>OWNER CONTROL</small>
        </div>
      </div>

      <h1>{sb?'Selamat datang':'Konfigurasi database diperlukan'}</h1>

      <p>
        {sb
          ? 'Masuk untuk mengelola keuangan.'
          : 'Hubungkan Supabase terlebih dahulu dengan mengisi Environment Variables di Vercel.'}
      </p>

      {sb ? (
        <>
          <form onSubmit={login}>
<input
  type="text"
  placeholder={authMode === 'signup' ? 'Buat Username' : 'Username atau Email'}
  value={email}
  onChange={e=>setEmail(e.target.value)}
  autoComplete="username"
  required
/>

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e=>setPassword(e.target.value)}
              required
              minLength="8"
            />

            <button className="primary wide">
              {authMode==='login'?'Masuk':'Buat akun'}
            </button>

            {authMode==='login' && (
              <>
                <div style={{
                  display:'flex',
                  alignItems:'center',
                  gap:'10px',
                  margin:'16px 0',
                  color:'var(--muted)',
                  fontSize:'12px'
                }}>
                  <div style={{flex:1,height:'1px',background:'var(--line)'}}/>
                  ATAU
                  <div style={{flex:1,height:'1px',background:'var(--line)'}}/>
                </div>

                <button
                  type="button"
                  className="secondary wide"
                  onClick={loginWithGoogle}
                >
                  <span style={{fontWeight:'700',marginRight:'9px'}}>G</span>
                  Masuk dengan Google
                </button>
              </>
            )}

            <button
              type="button"
              className="link"
              onClick={()=>setAuthMode(authMode==='login'?'signup':'login')}
            >
              {authMode==='login'
                ? 'Belum punya akun? Daftar'
                : 'Kembali ke login'}
            </button>
          </form>
          
        </>
      ) : (
        <div className="notice">
          Lihat file README.md di paket proyek untuk panduan setup.
        </div>
      )}

      {error && <p className="error">{error}</p>}

      <p style={{
        marginTop:'25px',
        textAlign:'center',
        fontSize:'12px',
        color:'var(--muted)'
      }}>
        Dashboard laporan keuangan ini di buat oleh Rendy Pratama.
      </p>
    </div>

    {whatsappEnabled && whatsappPhone && (
      <a
        href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent('Halo FinancePro, saya membutuhkan bantuan.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Customer Service WhatsApp"
        title="Hubungi Customer Service"
        style={{
          position:'fixed',
          right:'24px',
          bottom:'24px',
          width:'58px',
          height:'58px',
          borderRadius:'50%',
          background:'#25D366',
          color:'#fff',
          display:'flex',
          alignItems:'center',
          justifyContent:'center',
          boxShadow:'0 4px 14px rgba(0,0,0,.35)',
          zIndex:9999,
          textDecoration:'none'
        }}
      >
        <Headset size={27}/>
      </a>
    )}
  </div>
);
               const currentProfile = users.find(
               u => u.id === session?.user?.id
);

const isOwner = currentProfile?.role === 'owner';

const isPremium =
  subscription?.plan === 'premium' &&
  subscription?.status === 'active' &&
  (
    !subscription?.current_period_end ||
    new Date(subscription.current_period_end) > new Date()
  );

const isExpired =
  subscription?.plan === 'premium' &&
  (
    subscription?.status === 'expired' ||
    (
      subscription?.current_period_end &&
      new Date(subscription.current_period_end) <= new Date()
    )
  );

const membership = businessMembers.find(
  m => m.user_id === session?.user?.id
);

const isFree = !membership && !isOwner && !isPremium;

const nav = [
  ['dashboard','Dashboard',LayoutDashboard],
  ['transactions','Transaksi',ArrowLeftRight],
  ['transfers','Pindah Dana',ArrowRightLeft],
  ['banks','Rekening Bank',Landmark],
  ['reports','Laporan',TrendingUp],
  ['budgets','Anggaran',Wallet],
  ['goals','Target Keuangan',Target],
  ['users','Manajemen Pengguna',Users],
  ['backup','Backup & Restore',Download],
  ...(!isPremium ? [['upgrade','Upgrade Premium',Wallet]] : []),
  ['security','Keamanan',ShieldCheck],
  ['settings','Pengaturan',Settings],
];
               
const title = page === 'guide'
  ? 'Panduan Penggunaan'
  : nav.find(n => n[0] === page)?.[1] || 'Dashboard';

const field = (label, name, type = 'text', opts = null) => (
  <label>
    {label}
    {opts ? (
      <select
        value={form[name] || ''}
        onChange={e => setForm({
          ...form,
          [name]: e.target.value
        })}
        required
      >
        <option value="">Pilih {label.toLowerCase()}</option>
        {opts.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    ) : (
      <input
        type={name === 'amount' ? 'text' : type}
        inputMode={name === 'amount' ? 'numeric' : undefined}
        value={
          name === 'amount'
            ? formatNominal(form[name])
            : (form[name] ?? '')
        }
        onChange={e => setForm({
          ...form,
          [name]: name === 'amount'
            ? e.target.value.replace(/\D/g, '')
            : e.target.value
        })}
        required
      />
    )}
  </label>
);

  const canEditTx = !membership || isOwner || membership?.permissions?.['transactions.update'] === true;
const canDeleteTx = !membership || isOwner || membership?.permissions?.['transactions.delete'] === true;
const canEditTransfer = !membership || isOwner || membership?.permissions?.['transfers.update'] === true;
const canDeleteTransfer = !membership || isOwner || membership?.permissions?.['transfers.delete'] === true;
const table=(rows,kind='tx')=><div className="tablewrap">
  <table>
    <thead>
      <tr>
        {(kind==='tx'
          ? ['Tanggal','Keterangan','Kategori','Bank','Jenis','Nominal','Aksi']
          : kind==='transfer'
          ? ['Tanggal','Dari','Ke','Catatan','Nominal','Aksi']
          : ['Nama','Nomor rekening','Saldo']
        ).map(x=><th key={x}>{x}</th>)}
      </tr>
    </thead>
    <tbody>
{[...rows]
  .sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))
  .map(t=><tr key={t.id}>
    {kind==='tx'?<>
          <td>{t.transaction_date}</td>
          <td>{t.description}</td>
          <td>{t.categories?.name||'—'}</td>
          <td>{t.banks?.name||'—'}</td>
          <td>
            <span className={'tag '+t.type}>
              {t.type==='income'?'Pemasukan':'Pengeluaran'}
            </span>
          </td>
          <td className={t.type}>{money(t.amount)}</td>
          <td>
<div className="actions">
  {canEditTx && (
    <button type="button" title="Edit transaksi" aria-label="Edit transaksi" onClick={()=>editTx(t)}>
      <Pencil size={16}/>
    </button>
  )}

  {canDeleteTx && (
    <button type="button" className="danger" title="Hapus transaksi" aria-label="Hapus transaksi" onClick={()=>deleteTx(t)}>
      <Trash2 size={16}/>
    </button>
  )}
</div>
          </td>
        </>:kind==='transfer'?<>
          <td>{t.transfer_date}</td>
          <td>{t.from_bank?.name}</td>
          <td>{t.to_bank?.name}</td>
          <td>{t.note||'—'}</td>
          <td>{money(t.amount)}</td>
          <td>
<div className="actions">
  {canEditTransfer && (
    <button type="button" title="Edit transfer" aria-label="Edit transfer" onClick={()=>editTransfer(t)}>
      <Pencil size={16}/>
    </button>
  )}

  {canDeleteTransfer && (
    <button type="button" className="danger" title="Hapus transfer" aria-label="Hapus transfer" onClick={()=>deleteTransfer(t)}>
      <Trash2 size={16}/>
    </button>
  )}
</div>
          </td>
        </>:<>
          <td>{t.name}</td>
          <td>{t.account_number||'—'}</td>
          <td>{money(t.balance)}</td>
        </>}
      </tr>)}
    </tbody>
  </table>
  {!rows.length&&<p className="empty">Belum ada data.</p>}
</div>;
 
  return <div className={`${dark?'app dark':'app light'} theme-${colorTheme}`}>
    {mobileMenuOpen&&(
  <div
    className="mobile-menu-backdrop"
    onClick={()=>setMobileMenuOpen(false)}
  />
)}
  <aside className={`sidebar ${mobileMenuOpen?'mobile-open':''}`}><div className="brand"><span className="brandicon">F</span><div><b>FINANCE<span>PRO</span></b><small>OWNER CONTROL</small></div></div>

{(() => {
  const profile = users.find(
    u => u.id === session?.user?.id
  );

  const isPremiumOwner =
    !membership &&
    subscription?.plan === 'premium' &&
    subscription?.status === 'active' &&
    (
      !subscription.current_period_end ||
      new Date(subscription.current_period_end) > new Date()
    );

  const visibleNav = nav.filter(([id]) => {
    // Owner tidak memerlukan menu Upgrade Premium
    if (profile?.role === 'owner') {
      return id !== 'upgrade';
    }

    // Premium aktif tidak memerlukan menu Upgrade
    if (isPremiumOwner) {
      return id !== 'upgrade';
    }

    // Upgrade hanya untuk akun pribadi
    if (id === 'upgrade') {
      return !membership;
    }

    // Staff hanya mendapatkan menu sesuai permission Owner
    if (membership) {
      return (
membership.permissions?.[id] === true
      );
    }

    // Pengaturan dan keamanan tersedia untuk akun pribadi
    if (id === 'security' || id === 'settings') {
      return true;
    }

    // Menu akun Free
    return isFree && [
      'dashboard',
      'transactions',
      'transfers',
      'banks',
'reports',
'budgets',
'goals'
    ].includes(id);
  });

const mainIds = [
  'dashboard',
  'transactions',
  'transfers',
  'reports',
  'budgets',
  'goals'
];
  
  const advancedIds = [
    'banks',
    'users',
    'backup',
    'security',
    'settings',
    'upgrade'
  ];

  const renderNavItem = ([id, n, I]) => (
    <button
      key={id}
      className={page === id ? 'nav active' : 'nav'}
onClick={() => {
  const paths = {
    dashboard: 'dashboard',
    transactions: 'transaksi',
    transfers: 'transfer',
    reports: 'laporan',
    budgets: 'anggaran',
    goals: 'target-keuangan',
    banks: 'rekening',
    users: 'pengguna',
    backup: 'backup',
    security: 'keamanan',
    settings: 'pengaturan',
    upgrade: 'premium'
  };

  window.history.pushState(
    {},
    '',
    '/' + (paths[id] || id)
  );

  setPage(id);
  setMobileMenuOpen(false);
}}
  >
      <I size={17}/>
      {n}
    </button>
  );

  return (
    <>
 <small className="navlabel">MENU UTAMA</small>

{visibleNav
  .filter(([id]) => mainIds.includes(id))
  .map(renderNavItem)}

{visibleNav.some(([id]) => advancedIds.includes(id)) && (
  <details className="advanced-menu">
    <summary className="navlabel advanced-menu-toggle">
      <span>MENU LANJUTAN</span>
      <span className="advanced-arrow">⌄</span>
    </summary>

    {visibleNav
      .filter(([id]) => advancedIds.includes(id))
      .map(renderNavItem)}
  </details>
)}
      {whatsappEnabled && whatsappPhone && (
  <div style={{marginTop:'12px'}}>
    <button
      type="button"
      className="nav"
      onClick={()=>{
  setShowCustomerService(!showCustomerService);
  setMobileMenuOpen(false);
}}
    >
      <Headset size={17}/>
      Customer Service
      <span style={{marginLeft:'auto'}}>
        {showCustomerService ? '⌃' : '⌄'}
      </span>
    </button>

    {showCustomerService && (
      <a
        href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent('Halo FinancePro, saya membutuhkan bantuan.')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="nav"
        style={{
          marginTop:'6px',
          paddingLeft:'42px',
          color:'#25D366',
          textDecoration:'none'
        }}
      >
        WhatsApp
      </a>
    )}
  </div>
)}
    </>
  );
})()}

  <div className="sidefoot"><span className="online"/> SISTEM TERHUBUNG<small>Owner edition · v1.0</small></div></aside><main className="main">
<header>
  <button
    type="button"
    className="mobile-menu-toggle"
    onClick={()=>setMobileMenuOpen(true)}
    aria-label="Buka menu navigasi"
  >
    ☰
  </button>
  <div>

<small className="eyebrow">
  FINANCIAL OVERVIEW / OWNER
</small>
<h1>{title}</h1>
<small className="muted">
  {new Date().toLocaleDateString('id-ID',{
    weekday:'long',
    day:'numeric',
    month:'long',
    year:'numeric'
  })}
</small>
</div>

<div className="headactions">
  <button
    className="iconbtn"
    onClick={()=>setDark(!dark)}
    title="Ubah tema"
  >
    {dark?<Sun size={17}/>:<Moon size={17}/>}
  </button>

  <button
    className="iconbtn guide-btn"
    onClick={()=>setPage('guide')}
    title="Panduan Penggunaan"
    aria-label="Panduan Penggunaan"
  >
    ?
  </button>

  <span className="avatar">O</span>

  <button
    className="iconbtn"
    onClick={()=>sb.auth.signOut()}
    title="Keluar"
  >
    <LogOut size={17}/>
  </button>
</div>
</header>
{error&&<div className={`notice ${errorType}`} onClick={()=>setError('')}>{error}　×</div>}

{loading && (
  <div className="loading-screen">
    <div className="loading-logo">F</div>
    <div className="loading-spinner"></div>
    <p>MEMUAT FINANCEPRO...</p>
  </div>
)}
   
{page === 'guide' && (
  <div className="guide-page">
    <div className="guide-heading">
      <div>
        <span className="eyebrow">FINANCEPRO HELP CENTER</span>
        <h2>Panduan Penggunaan</h2>
        <p className="muted">
          Pelajari cara menggunakan fitur FinancePro untuk
          mengelola keuangan dengan lebih mudah.
        </p>
      </div>

      <button
        className="btn"
        onClick={() => setPage('dashboard')}
      >
        Kembali ke Dashboard
      </button>
    </div>

    <div className="guide-grid">
      <div className="guide-card">
        <b>01. Persiapan Awal</b>
        <p>
          Sebelum mencatat transaksi, siapkan kategori dan
          rekening bank terlebih dahulu.
        </p>
      </div>

      <div className="guide-card">
        <b>02. Kategori Keuangan</b>
        <p>
          Buka Menu Lanjutan → Pengaturan untuk menambahkan
          kategori pemasukan dan pengeluaran sesuai kebutuhan.
        </p>
      </div>

      <div className="guide-card">
        <b>03. Rekening Bank</b>
        <p>
          Buka Menu Lanjutan → Rekening Bank untuk menambahkan
          rekening yang digunakan dalam pencatatan keuangan.
        </p>
      </div>

      <div className="guide-card">
        <b>04. Transaksi</b>
        <p>
          Gunakan menu Transaksi untuk mencatat pemasukan
          dan pengeluaran. Pilih kategori dan rekening yang sesuai.
        </p>
      </div>

      <div className="guide-card">
        <b>05. Pindah Dana</b>
        <p>
          Gunakan menu Pindah Dana untuk mencatat perpindahan
          saldo dari satu rekening ke rekening lainnya.
        </p>
      </div>

      <div className="guide-card">
        <b>06. Anggaran</b>
        <p>
          Buat anggaran untuk membantu mengatur dan memantau
          batas pengeluaran berdasarkan kategori.
        </p>
      </div>

      <div className="guide-card">
        <b>07. Laporan Keuangan</b>
        <p>
          Periksa laporan untuk melihat ringkasan pemasukan,
          pengeluaran, dan kondisi keuangan berdasarkan periode.
        </p>
      </div>

      <div className="guide-card">
        <b>08. Keamanan Akun</b>
        <p>
          Buka Menu Lanjutan → Keamanan untuk mengelola
          perlindungan akun dan autentikasi dua faktor.
        </p>
      </div>

      <div className="guide-card">
        <b>09. Pengaturan Akun</b>
        <p>
          Gunakan Menu Lanjutan → Pengaturan untuk mengelola
          kategori dan pengaturan yang tersedia pada akun.
        </p>
      </div>
    </div>
  </div>
)}

{page==='dashboard'&&<>
<div className="toolbar">
  <div style={{
    display:'flex',
    alignItems:'center',
    gap:'12px',
    flexWrap:'wrap'
  }}>
    <b>Ringkasan Keuangan</b>

{appPinEnabled && (
  <button
    type="button"
    onClick={lockFinancePro}
    title="Kunci aplikasi FinancePro"
    style={{
      display:'flex',
      alignItems:'center',
      gap:'6px',
      padding:'8px 12px',
      borderRadius:'9px',
      border:'1px solid var(--border)',
      background:'var(--card)',
      color:'var(--text)',
      cursor:'pointer',
      fontWeight:'600'
    }}
  >
    🔒 Kunci Aplikasi
  </button>
)}
  </div>
    <div className="dashboard-filters">
      <select
        value={period}
        onChange={e => {
          const value = e.target.value;
          const now = new Date();
          const pad = n => String(n).padStart(2, '0');

          setPeriod(value);
          setYear(now.getFullYear());

          if (value === 'month') {
            setStartDate(
              `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`
            );

            const lastDay = new Date(
              now.getFullYear(),
              now.getMonth() + 1,
              0
            );

            setEndDate(
              `${lastDay.getFullYear()}-${pad(lastDay.getMonth() + 1)}-${pad(lastDay.getDate())}`
            );
          }

          if (value === 'last') {
            const lastMonth = new Date(
              now.getFullYear(),
              now.getMonth() - 1,
              1
            );

            const lastDay = new Date(
              now.getFullYear(),
              now.getMonth(),
              0
            );

            setStartDate(
              `${lastMonth.getFullYear()}-${pad(lastMonth.getMonth() + 1)}-01`
            );

            setEndDate(
              `${lastDay.getFullYear()}-${pad(lastDay.getMonth() + 1)}-${pad(lastDay.getDate())}`
            );
          }

          if (value === 'year') {
            setStartDate(`${now.getFullYear()}-01-01`);
            setEndDate(`${now.getFullYear()}-12-31`);
          }
        }}
      >
        <option value="month">Bulan Ini</option>
        <option value="last">Bulan Lalu</option>
        <option value="year">Tahun Ini</option>
        <option value="manual">Manual</option>
      </select>

      <div className="dashboard-date-field">
        <input
          type="date"
          value={startDate}
          onChange={e => {
            setStartDate(e.target.value);
            setPeriod('manual');
          }}
          aria-label="Dari tanggal"
        />
        <span className="custom-calendar-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="3" y="5" width="18" height="16" rx="2"/>
            <path d="M16 3v4M8 3v4M3 10h18"/>
            <path d="M8 14h2M14 14h2M8 18h2"/>
          </svg>
        </span>
      </div>

      <div className="dashboard-date-field">
        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={e => {
            setEndDate(e.target.value);
            setPeriod('manual');
          }}
          aria-label="Sampai tanggal"
        />
        <span className="custom-calendar-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="3" y="5" width="18" height="16" rx="2"/>
            <path d="M16 3v4M8 3v4M3 10h18"/>
            <path d="M8 14h2M14 14h2M8 18h2"/>
          </svg>
        </span>
      </div>
    </div>
  </div>
<div className="stats">
  <Stat
    icon={TrendingUp}
    label="Total Pemasukan"
    value={money(income)}
    color="green"
  />
  <Stat
    icon={TrendingDown}
    label="Total Pengeluaran"
    value={money(expense)}
    color="red"
  />
  <Stat
    icon={Wallet}
    label="Saldo Bersih Periode"
    value={money(income-expense)}
    color="blue"
  />
  <Stat
    icon={Landmark}
    label="Total Saldo Bank"
    value={money(balance)}
    color="gold"
  />
</div>


<div className="category-donuts">

{/* DONAT PEMASUKAN */}
<div className="panel category-donut-panel">
  <h3>Komposisi Kategori Pemasukan</h3>

  <div className="category-donut-wrap" style={{position:'relative'}}>
    <div
      className="category-donut"
      style={{
        background: dashboardDonutGradient(dashboardIncomeCategoryTotals),
        cursor: 'pointer'
      }}
      onMouseMove={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        const radius = Math.sqrt(x * x + y * y);
        if (radius < rect.width * 0.22) {
          setDonutTooltip(null);
          return;
        }

        const total = dashboardIncomeCategoryTotals.reduce(
          (sum, item) => sum + item.total, 0
        );

        if (total <= 0) return;

        const angle =
          (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360;

        let current = 0;

        for (const item of dashboardIncomeCategoryTotals) {
          const next = current + (item.total / total) * 360;

          if (angle >= current && angle < next) {
setDonutTooltip({
  type: 'income',
  name: item.name,
  total: item.total
});
            return;
          }

          current = next;
        }
      }}
      onMouseLeave={() => setDonutTooltip(null)}
    >
      <div className="category-donut-center">
        <span className="muted tiny">Total Pemasukan</span>
        <b>{money(income)}</b>
      </div>
    </div>

{donutTooltip && donutTooltip.type === 'income' && (
  <div style={{
        position:'absolute',
        top:'5px',
        left:'50%',
        transform:'translateX(-50%)',
        zIndex:10,
        background:'#17251f',
        color:'#ffffff',
        border:'1px solid #e8c16a',
        borderRadius:'8px',
        padding:'9px 14px',
        boxShadow:'0 4px 15px rgba(0,0,0,0.3)',
        textAlign:'center',
        pointerEvents:'none',
        whiteSpace:'nowrap'
      }}>
        <div style={{fontSize:'12px'}}>{donutTooltip.name}</div>
        <b style={{color:'#e8c16a'}}>
          {money(donutTooltip.total)}
        </b>
      </div>
    )}
  </div>

  <div className="category-donut-legend">
    {dashboardIncomeCategoryTotals.map((item, index) => (
      <div className="category-donut-item" key={item.id}>
        <div className="category-donut-name">
          <span
            className="category-donut-dot"
            style={{
              background: dashboardDonutColors[index % dashboardDonutColors.length]
            }}
          />
          <span>{item.name}</span>
        </div>

        <div className="category-donut-value">
          <b>{money(item.total)}</b>
          <span className="muted tiny">
            {income > 0 ? ((item.total / income) * 100).toFixed(1) : 0}%
          </span>
        </div>
      </div>
    ))}

    {dashboardIncomeCategoryTotals.length === 0 && (
      <p className="muted tiny">
        Belum ada data pemasukan pada periode ini.
      </p>
    )}
  </div>
</div>
  
{/* DONAT PENGELUARAN */}
<div className="panel category-donut-panel">
  <h3>Komposisi Kategori Pengeluaran</h3>

  <div className="category-donut-wrap" style={{position:'relative'}}>
    <div
      className="category-donut"
      style={{
        background: dashboardDonutGradient(dashboardExpenseCategoryTotals),
        cursor: 'pointer'
      }}
      onMouseMove={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        const radius = Math.sqrt(x * x + y * y);
        if (radius < rect.width * 0.22) {
          setDonutTooltip(null);
          return;
        }

        const total = dashboardExpenseCategoryTotals.reduce(
          (sum, item) => sum + item.total, 0
        );

        if (total <= 0) return;

        const angle =
          (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360;

        let current = 0;

        for (const item of dashboardExpenseCategoryTotals) {
          const next = current + (item.total / total) * 360;

          if (angle >= current && angle < next) {
setDonutTooltip({
  type: 'expense',
  name: item.name,
  total: item.total
});
            return;
          }

          current = next;
        }
      }}
      onMouseLeave={() => setDonutTooltip(null)}
    >
      <div className="category-donut-center">
        <span className="muted tiny">Total Pengeluaran</span>
        <b>{money(expense)}</b>
      </div>
    </div>

{donutTooltip && donutTooltip.type === 'expense' && (
  <div style={{
        position:'absolute',
        top:'5px',
        left:'50%',
        transform:'translateX(-50%)',
        zIndex:10,
        background:'#17251f',
        color:'#ffffff',
        border:'1px solid #e8c16a',
        borderRadius:'8px',
        padding:'9px 14px',
        boxShadow:'0 4px 15px rgba(0,0,0,0.3)',
        textAlign:'center',
        pointerEvents:'none',
        whiteSpace:'nowrap'
      }}>
        <div style={{fontSize:'12px'}}>{donutTooltip.name}</div>
        <b style={{color:'#e8c16a'}}>
          {money(donutTooltip.total)}
        </b>
      </div>
    )}
  </div>

  <div className="category-donut-legend">
    {dashboardExpenseCategoryTotals.map((item, index) => (
      <div className="category-donut-item" key={item.id}>
        <div className="category-donut-name">
          <span
            className="category-donut-dot"
            style={{
              background: dashboardDonutColors[index % dashboardDonutColors.length]
            }}
          />
          <span>{item.name}</span>
        </div>

        <div className="category-donut-value">
          <b>{money(item.total)}</b>
          <span className="muted tiny">
            {expense > 0 ? ((item.total / expense) * 100).toFixed(1) : 0}%
          </span>
        </div>
      </div>
    ))}

    {dashboardExpenseCategoryTotals.length === 0 && (
      <p className="muted tiny">
        Belum ada data pengeluaran pada periode ini.
      </p>
    )}
  </div>
</div>

</div>
  
<div className="charts">
 <div className="panel"><h3>Pemasukan & Pengeluaran</h3><ResponsiveContainer width="100%" height={260}><BarChart data={chart}>
  <CartesianGrid
    stroke="#66583b"
    strokeDasharray="3 6"
    vertical={false}
  />
 <XAxis
  dataKey="month"
  stroke="#b9a77e"
  tick={{fill:'#c9c1ad',fontSize:11}}
  axisLine={{stroke:'#66583b'}}
  tickLine={false}
/>
<YAxis
  stroke="#b9a77e"
  tick={{fill:'#c9c1ad',fontSize:11}}
  axisLine={false}
  tickLine={false}
  tickFormatter={v=>v>=1e6?(v/1e6)+'jt':v}
/>
 <Tooltip
  formatter={v=>money(v)}
  contentStyle={{
    background:'#142137',
    border:'1px solid #d4af5f',
    borderRadius:'10px',
    color:'#f5dfaa',
    boxShadow:'0 8px 25px rgba(0,0,0,.35)'
  }}
  labelStyle={{color:'#e8c16a'}}
  itemStyle={{color:'#f2dfb4'}}
/>
<Legend
  wrapperStyle={{
    color:'#e8d9b5',
    fontSize:'12px',
    paddingTop:'12px'
  }}
  iconType="circle"
  iconSize={9}
/>
 <Bar
  dataKey="income"
  name="Pemasukan"
  fill="#e8c16a"
  radius={[6,6,0,0]}
/>
<Bar
  dataKey="expense"
  name="Pengeluaran"
  fill="#e87985"
  radius={[6,6,0,0]}
/></BarChart></ResponsiveContainer>
</div>
 <div className="panel"><h3>Saldo Rekening Bank</h3><div className="banklist">{banks.map(b=><div className="bankrow"><span className="bankbadge">{b.name.slice(0,2).toUpperCase()}</span><div className="bankinfo"><b>{b.name}</b><small>{b.account_number||'Rekening'}</small></div><strong>{money(b.balance)}</strong></div>)}</div></div></div><div className="panel">
  <h3>Diagram Pemasukan vs Pengeluaran 12 Bulan</h3>

  <p className="muted tiny">
    Perbandingan keuangan selama tahun {year}.
  </p>


  <ResponsiveContainer width="100%" height={320}>
   <BarChart data={annualChart}>
  <CartesianGrid
    stroke="#66583b"
    strokeDasharray="3 6"
    vertical={false}
  />
<XAxis
  dataKey="month"
  stroke="#b9a77e"
  tick={{fill:'#c9c1ad',fontSize:11}}
  axisLine={{stroke:'#66583b'}}
  tickLine={false}
/>
<YAxis
  stroke="#b9a77e"
  tick={{fill:'#c9c1ad',fontSize:11}}
  axisLine={false}
  tickLine={false}
  tickFormatter={v=>
    v>=1000000
      ? (v/1000000).toFixed(1)+' jt'
      : v>=1000
        ? (v/1000).toFixed(0)+' rb'
        : v
  }
/>
    <Tooltip
  formatter={v=>money(v)}
  contentStyle={{
    background:'#142137',
    border:'1px solid #d4af5f',
    borderRadius:'10px',
    color:'#f5dfaa',
    boxShadow:'0 8px 25px rgba(0,0,0,.35)'
  }}
  labelStyle={{color:'#e8c16a'}}
itemStyle={{color:'#f2dfb4'}}
 />
<Legend
  wrapperStyle={{
    color:'#e8d9b5',
    fontSize:'12px',
    paddingTop:'12px'
  }}
  iconType="circle"
  iconSize={9}
/>
     <Bar
  dataKey="income"
  name="Pemasukan"
  fill="#e8c16a"
  radius={[6,6,0,0]}
/>
<Bar
  dataKey="expense"
  name="Pengeluaran"
  fill="#e87985"
  radius={[6,6,0,0]}
/>
    </BarChart>

  </ResponsiveContainer>
</div>


</>}
   
{page==='transactions'&&
<div className="panel">
  <div className="panelhead">
    <h3>Daftar Transaksi</h3>
    <div>
      <button className="secondary" onClick={()=>open('expense',{type:'expense'})}>
        − Pengeluaran
      </button>
      <button className="primary" onClick={()=>open('income',{type:'income'})}>
        ＋ Pemasukan
      </button>
    </div>
  </div>
  <div style={{
    display:'flex',
    alignItems:'center',
    gap:'10px',
    marginBottom:'16px',
    flexWrap:'wrap'
  }}>
<label style={{fontSize:'11px'}}>Filter Kategori:</label>
    <select
      value={transactionCategoryFilter}
      onChange={e=>setTransactionCategoryFilter(e.target.value)}
      style={{
        borderRadius:'8px',
        border:'1px solid var(--line)',
        background:'var(--panel)',
        color:'var(--text)',
        width:'auto',
        minWidth:'150px',
        maxWidth:'100%',
        height:'30px',
        fontSize:'12px',
        padding:'6px 9px'
      }}
    >
      <option value="all">Semua Kategori</option>
      {cats.map(c=>(
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>

<label style={{fontSize:'11px'}}>Jenis:</label>
    <select
      value={transactionTypeFilter}
      onChange={e=>setTransactionTypeFilter(e.target.value)}
      style={{
        borderRadius:'8px',
        border:'1px solid var(--line)',
        background:'var(--panel)',
        color:'var(--text)',
        width:'auto',
        minWidth:'150px',
        maxWidth:'100%',
        height:'30px',
        fontSize:'12px',
        padding:'6px 9px'
      }}
    >
<option value="all">Semua Jenis</option>
      <option value="income">Pemasukan</option>
      <option value="expense">Pengeluaran</option>
       </select>

<label style={{fontSize:'11px'}}>Total Nominal:</label>
    <strong style={{
      fontSize:'13px',
      color:'var(--text)'
    }}>
      {money(
        tx.filter(t=>
          (transactionCategoryFilter==='all' ||
            String(t.category_id)===String(transactionCategoryFilter)) &&
          (transactionTypeFilter==='all' ||
            t.type===transactionTypeFilter)
        ).reduce((sum,t)=>sum+Number(t.amount||0),0)
      )}
    </strong>
  </div>

  {table(
    tx.filter(t=>
      (transactionCategoryFilter==='all' ||
        String(t.category_id)===String(transactionCategoryFilter)) &&
      (transactionTypeFilter==='all' ||
        t.type===transactionTypeFilter)
    )
  )}
</div>
}
   {page==='transfers'&&<div className="panel formpanel"><h3>Transfer Antar Rekening</h3><p className="muted">Pemindahan dana tidak dihitung sebagai pemasukan atau pengeluaran.</p><button className="primary" onClick={()=>open('transfer')}>＋ Buat Transfer</button>{table(transfers,'transfer')}</div>}
{page==='banks'&&
<div className="panel">
  <div className="panelhead">
    <h3>Rekening Bank</h3>
    <button className="primary" onClick={()=>open('bank')}>
      ＋ Tambah Bank
    </button>
  </div>

  <div className="bankcards">
    {banks.map(b=>
      <div className="bankcard" key={b.id}>
        <Landmark/>
       <div style={{
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px'
}}>
  <h3>{b.name}</h3>
<div style={{
  display:'flex',
  alignItems:'center',
  gap:'6px'
}}>
<small style={{fontSize:'11px', color:'#aab8cc'}}>
  Saldo Awal: {money(b.initial_balance)}
</small>
{(!membership || isOwner || membership?.permissions?.['banks.update'] === true) && (
  <button
    type="button"
    className="iconbtn"
    style={{
      padding:'2px',
      width:'22px',
      height:'22px',
      minWidth:'22px',
      borderRadius:'6px'
    }}
    title="Edit saldo awal"
    aria-label="Edit saldo awal"
    onClick={()=>editBank(b)}
  >
    <Pencil size={12}/>
  </button>
)}
</div>
  </div>
        <small>{b.account_number}</small>
        <h2>{money(b.balance)}</h2>

{(!membership || isOwner || membership?.permissions?.['banks.delete'] === true) && (
  <button
    type="button"
    className="secondary deletebtn"
    onClick={()=>deleteBank(b.id,b.name)}
  >
    <Trash2 size={14}/> Hapus Rekening
  </button>
)}
      </div>
    )}
  </div>
</div>
}
{page==='budgets'&&(()=>{
  const expenseCats = cats.filter(c=>c.type==='expense');

  const visibleBudgets = expenseCats.map(category=>{
    const monthly = budgets.find(b=>
      b.category_id===category.id &&
      b.budget_type==='monthly' &&
      b.budget_month===`${budgetMonth}-01`
    );

    const recurring = budgets.find(b=>
      b.category_id===category.id &&
      b.budget_type==='recurring'
    );

    const budget = monthly || recurring;
    if(!budget) return null;

    const spent = tx
      .filter(t=>
        t.type==='expense' &&
        t.category_id===category.id &&
        String(t.transaction_date).slice(0,7)===budgetMonth
      )
      .reduce((sum,t)=>sum+Number(t.amount),0);

    const percent = spent / Number(budget.amount) * 100;

    return {category,budget,spent,percent};
  }).filter(Boolean);

return (
    <div className="budget-page">
      <div className="panel budget-header">
        <h2>Anggaran Pengeluaran</h2>
        <p className="muted">
          Atur batas pengeluaran dan pantau pemakaian anggaran.
        </p>
      </div>
<div
  className="field"
  style={{
    marginTop:'20px',
    display:'flex',
    alignItems:'center',
    justifyContent:'center',
    gap:'14px'
  }}
>
 <label style={{margin:0}}>
    Periode Anggaran
  </label>
<div className="dashboard-date-field budget-month-field">
  <input
    type="month"
    value={budgetMonth}
    onChange={e=>setBudgetMonth(e.target.value)}
    aria-label="Periode Anggaran"
  />
  <CalendarDays size={18}/>
</div>
  
</div>
<div className="panel">
  <h3>Tambah atau Perbarui Anggaran</h3>

  <form onSubmit={saveBudget} className="budget-form">
          <div className="field">
            <label>Kategori Pengeluaran</label>
            <select
              value={budgetForm.category_id}
              onChange={e=>setBudgetForm({
                ...budgetForm,
                category_id:e.target.value
              })}
              required
            >
              <option value="">Pilih kategori</option>
              {expenseCats.map(c=>(
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Jenis Anggaran</label>
            <select
              value={budgetForm.budget_type}
              onChange={e=>setBudgetForm({
                ...budgetForm,
                budget_type:e.target.value
              })}
            >
              <option value="recurring">Rutin setiap bulan</option>
              <option value="monthly">Khusus bulan ini</option>
            </select>
          </div>

          <div className="field">
            <label>Nominal Anggaran</label>
            <input
              type="number"
              min="1"
              placeholder="Masukkan nominal anggaran"
              value={budgetForm.amount}
              onChange={e=>setBudgetForm({
                ...budgetForm,
                amount:e.target.value
              })}
              required
            />
          </div>

<button className="primary budget-submit" type="submit">
  {editingBudgetId ? 'Simpan Perubahan' : 'Simpan Anggaran'}
</button>
  </form>
      </div>

<div style={{
  marginTop:'28px',
  display:'flex',
  justifyContent:'space-between',
  alignItems:'center',
  gap:'12px',
  flexWrap:'wrap'
}}>
  <h3 style={{margin:0}}>Daftar Anggaran</h3>

  <div style={{textAlign:'right'}}>
    <span className="muted tiny">Total Anggaran</span>
    <div style={{
      fontSize:'18px',
      fontWeight:'700',
      color:'#22c55e'
    }}>
      {money(
        visibleBudgets.reduce(
          (sum,item)=>sum+Number(item.budget.amount),
          0
        )
      )}
    </div>
  </div>
</div>
      {visibleBudgets.length===0 ? (
        <p className="muted">
          Belum ada anggaran untuk periode ini.
        </p>
      ) : visibleBudgets.map(item=>{
        const remaining = Number(item.budget.amount)-item.spent;
        const percent = item.percent;
        const progress = Math.min(100,Math.max(0,percent));

        return (
<div className="budget-card" key={item.category.id}>
  <div style={{
    display:'flex',
    justifyContent:'space-between',
    alignItems:'center',
    gap:'12px',
    flexWrap:'wrap'
  }}>
    <div>
      <strong>{item.category.name}</strong>
      <p className="muted tiny">
        {item.budget.budget_type==='monthly'
          ? 'Khusus bulan ini'
          : 'Anggaran rutin'}
      </p>
    </div>

<div style={{display:'flex',gap:'8px'}}>
  <button
    type="button"
    className="secondary"
    onClick={()=>editBudget(item.budget)}
  >
    <Pencil size={14}/> Edit
  </button>

  <button
    type="button"
    className="secondary deletebtn"
    onClick={()=>deleteBudget(item.budget)}
  >
    <Trash2 size={14}/> Hapus
  </button>
</div>
  </div>

            <p>
              Terpakai: <strong>{money(item.spent)}</strong>
              {' / '}
              {money(item.budget.amount)}
            </p>
<div className="budget-progress">
              <div style={{
                width:`${progress}%`,
                height:'100%',
                background:percent>=100?'#ef4444':percent>=90?'#f97316':percent>=80?'#eab308':'#22c55e',
                borderRadius:'20px'
              }}/>
            </div>

            <p className="tiny muted">
              {percent.toFixed(1)}% terpakai
            </p>

            <p>
              {remaining>=0?'Sisa anggaran: ':'Melebihi anggaran: '}
              <strong>{money(Math.abs(remaining))}</strong>
            </p>
          </div>

          
        );
      })}
    </div>
  );
})()}

{page==='goals'&&(()=>{
  const activeGoals = goals.filter(g=>g.status==='active');

  const getCollected = goalId =>
    goalContributions
      .filter(c=>c.goal_id===goalId)
      .reduce((sum,c)=>sum+Number(c.amount),0);

  const totalTarget = activeGoals.reduce(
    (sum,g)=>sum+Number(g.target_amount),0
  );

  const totalCollected = activeGoals.reduce(
    (sum,g)=>sum+getCollected(g.id),0
  );

  const canCreate = !isFree || activeGoals.length < 3;

  return (
    <div className="budget-page">

      <div className="panel">
        <h2>Target Keuangan</h2>
        <p className="muted">
          Rencanakan tujuan keuangan dan pantau perkembangan tabungan Anda.
        </p>
      </div>

      <div className="grid-3" style={{marginTop:'18px'}}>
        <div className="panel">
          <span className="muted tiny">Target Aktif</span>
          <h2>{activeGoals.length}</h2>
        </div>

        <div className="panel">
          <span className="muted tiny">Total Target</span>
          <h3>{money(totalTarget)}</h3>
        </div>

        <div className="panel">
          <span className="muted tiny">Total Terkumpul</span>
          <h3 style={{color:'#22c55e'}}>
            {money(totalCollected)}
          </h3>
        </div>
      </div>

<div
  id="goal-form"
  className="panel"
  style={{marginTop:'18px'}}
>
  <h3>
          {editingGoalId ? 'Perbarui Target' : 'Buat Target Keuangan'}
        </h3>

        {!canCreate && !editingGoalId ? (
          <p className="muted">
            Akun Free hanya dapat memiliki maksimal 3 target aktif.
            Selesaikan atau batalkan target sebelumnya untuk membuat target baru.
          </p>
        ) : (
<form onSubmit={saveGoal} className="goal-form">
  <div className="field">
              <label>Nama Target</label>
              <input
                value={goalForm.title}
                onChange={e=>setGoalForm({
                  ...goalForm,
                  title:e.target.value
                })}
                placeholder="Contoh: Dana Darurat"
                required
              />
            </div>

            <div className="field">
              <label>Deskripsi</label>
              <textarea
                value={goalForm.description}
                onChange={e=>setGoalForm({
                  ...goalForm,
                  description:e.target.value
                })}
                placeholder="Keterangan target (opsional)"
              />
            </div>

            <div className="field">
              <label>Nominal Target</label>
              <input
                type="number"
                min="1"
                value={goalForm.target_amount}
                onChange={e=>setGoalForm({
                  ...goalForm,
                  target_amount:e.target.value
                })}
                placeholder="Masukkan nominal target"
                required
              />
            </div>

            <div className="field">
              <label>Tanggal Target</label>
              <input
                type="date"
                value={goalForm.target_date}
                onChange={e=>setGoalForm({
                  ...goalForm,
                  target_date:e.target.value
                })}
              />
            </div>

            <button className="primary" type="submit">
              {editingGoalId ? 'Simpan Perubahan' : 'Buat Target'}
            </button>

            {editingGoalId && (
              <button
                type="button"
                className="secondary"
                style={{marginLeft:'8px'}}
                onClick={()=>{
                  setEditingGoalId(null);
                  setGoalForm({
                    title:'',
                    description:'',
                    target_amount:'',
                    target_date:''
                  });
                }}
              >
                Batal
              </button>
            )}
          </form>
        )}
      </div>

      <div style={{marginTop:'28px'}}>
        <h3>Daftar Target Keuangan</h3>

        {goals.length===0 ? (
          <p className="muted">
            Belum ada target keuangan. Silakan buat target pertama Anda.
          </p>
        ) : goals.map(goal=>{
          const collected = getCollected(goal.id);
          const remaining = Math.max(
            0,
            Number(goal.target_amount)-collected
          );
          const percent = Math.min(
            100,
            collected/Number(goal.target_amount)*100
          );

          return (
            <div className="budget-card" key={goal.id}>
              <div style={{
                display:'flex',
                justifyContent:'space-between',
                alignItems:'center',
                gap:'12px',
                flexWrap:'wrap'
              }}>
                <div>
                  <strong>{goal.title}</strong>
                  <p className="muted tiny">
                    {goal.description || 'Target keuangan'}
                  </p>
                  <span className="muted tiny">
                    Status: {goal.status==='active'
                      ? 'Aktif'
                      : goal.status==='completed'
                        ? 'Selesai'
                        : 'Dibatalkan'}
                  </span>
                </div>

                <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
                  {goal.status==='active' && (
                    <>
                      <button
                        className="secondary"
                        type="button"
onClick={()=>{
  setEditingGoalId(goal.id);
  setGoalForm({
    title:goal.title,
    description:goal.description || '',
    target_amount:String(goal.target_amount),
    target_date:goal.target_date || ''
  });

  document.getElementById('goal-form')?.scrollIntoView({
    behavior:'smooth',
    block:'start'
  });
}}
                      >
                        <Pencil size={14}/> Edit
                      </button>

                      <button
                        className="secondary"
                        type="button"
                        onClick={()=>setSelectedGoalId(goal.id)}
                      >
                        <Plus size={14}/> Kontribusi
                      </button>
                    </>
                  )}

                  <button
                    className="secondary deletebtn"
                    type="button"
                    onClick={()=>deleteGoal(goal)}
                  >
                    <Trash2 size={14}/> Hapus
                  </button>
                </div>
              </div>

              <p>
                Terkumpul: <strong>{money(collected)}</strong>
                {' / '}
                {money(goal.target_amount)}
              </p>

              <div className="budget-progress">
                <div style={{
                  width:`${percent}%`,
                  height:'100%',
                  background:'#22c55e',
                  borderRadius:'20px'
                }}/>
              </div>

              <p className="tiny muted">
                {percent.toFixed(1)}% tercapai
              </p>

              <p>
                Sisa target: <strong>{money(remaining)}</strong>
              </p>

              {goal.target_date && (
                <p className="tiny muted">
                  Tanggal target: {goal.target_date}
                </p>
              )}

              {selectedGoalId===goal.id && (
                <div className="panel" style={{marginTop:'15px'}}>
<h4>
  {editingGoalContributionId
    ? 'Edit Kontribusi'
    : 'Tambah Kontribusi'}
</h4>
<form onSubmit={saveGoalContribution} className="goal-form">
  <div className="field">
                      <label>Nominal Kontribusi</label>
                      <input
                        type="number"
                        min="1"
                        value={goalContributionForm.amount}
                        onChange={e=>setGoalContributionForm({
                          ...goalContributionForm,
                          amount:e.target.value
                        })}
                        required
                      />
                    </div>

                    <div className="field">
                      <label>Tanggal</label>
                      <input
                        type="date"
                        value={goalContributionForm.contribution_date}
                        onChange={e=>setGoalContributionForm({
                          ...goalContributionForm,
                          contribution_date:e.target.value
                        })}
                        required
                      />
                    </div>

                    <div className="field">
                      <label>Catatan</label>
                      <input
                        value={goalContributionForm.note}
                        onChange={e=>setGoalContributionForm({
                          ...goalContributionForm,
                          note:e.target.value
                        })}
                        placeholder="Catatan (opsional)"
                      />
                    </div>

                    <button className="primary" type="submit">
                      {editingGoalContributionId
  ? 'Simpan Perubahan'
  : 'Simpan Kontribusi'}
                    </button>

                    <button
                      type="button"
                      className="secondary"
                      style={{marginLeft:'8px'}}
                      onClick={()=>setSelectedGoalId(null)}
                    >
                      Batal
                    </button>
                  </form>
                </div>
              )}

<div className="goal-history" style={{marginTop:'15px'}}>
  <strong>Riwayat Kontribusi</strong>
  
{goalContributions.filter(c=>c.goal_id===goal.id).length===0 ? (
  <p className="muted tiny">
    Belum ada kontribusi.
  </p>
) : goalContributions
  .filter(c=>c.goal_id===goal.id)
  .map(c=>(
    <div
      key={c.id}
      style={{
        display:'flex',
        justifyContent:'space-between',
        alignItems:'center',
        gap:'10px',
        padding:'10px 0',
        borderBottom:'1px solid var(--border)',
        flexWrap:'wrap'
      }}
    >
      <div>
        <strong>{money(c.amount)}</strong>
        <p className="tiny muted" style={{margin:'3px 0'}}>
          {c.contribution_date}
          {c.note ? ` - ${c.note}` : ''}
        </p>
      </div>

      <div style={{display:'flex',gap:'7px'}}>
        <button
          type="button"
          className="secondary"
          onClick={()=>{
            setSelectedGoalId(goal.id);
            setEditingGoalContributionId(c.id);
            setGoalContributionForm({
              amount:String(c.amount),
              contribution_date:c.contribution_date,
              note:c.note || ''
            });
          }}
        >
          <Pencil size={14}/> Edit
        </button>

        <button
          type="button"
          className="secondary deletebtn"
          onClick={()=>deleteGoalContribution(c)}
        >
          <Trash2 size={14}/> Hapus
        </button>
      </div>
    </div>
  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
})()}
    
{page==='upgrade'&&(
  <div className="settingsgrid">
    <div className="panel">
{isPremium ? (
  <div style={{
    textAlign:'center',
    padding:'60px 20px'
  }}>
    <div style={{
      fontSize:'60px',
      color:'#22c55e',
      marginBottom:'15px'
    }}>
      ✓
    </div>

    <h2 style={{color:'#e8c16a'}}>
      Aktivasi Premium Berhasil!
    </h2>

    <p className="muted">
      Selamat menikmati fitur Premium!
    </p>
  </div>
) : (
  <>
      <div style={{textAlign:'center',padding:'25px 10px'}}>
        <h2 style={{color:'#e8c16a',marginBottom:'8px'}}>
          Upgrade ke FinancePro Premium
        </h2>
        <p className="muted">
          Kelola keuangan dan bisnis Anda tanpa batas.
        </p>
      </div>

      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',
        gap:'16px'
      }}>
        <div className="panel" style={{
          border:selectedBillingCycle==='monthly'
            ? '2px solid #e8c16a'
            : '1px solid var(--line)'
        }}>
          <h3>Premium Bulanan</h3>
          <h2 style={{color:'#e8c16a'}}>Rp29.000</h2>
          <p className="muted tiny">Masa akses 1 bulan</p>

          <button
            className="primary"
            style={{width:'100%'}}
            onClick={()=>setSelectedBillingCycle('monthly')}
          >
            {selectedBillingCycle==='monthly'
              ? 'Paket Dipilih'
              : 'Pilih Bulanan'}
          </button>
        </div>

        <div className="panel" style={{
          border:selectedBillingCycle==='yearly'
            ? '2px solid #e8c16a'
            : '1px solid var(--line)'
        }}>
          <h3>Premium Tahunan</h3>
          <h2 style={{color:'#e8c16a'}}>Rp249.000</h2>
          <p className="muted tiny">Masa akses 12 bulan</p>

          <button
            className="primary"
            style={{width:'100%'}}
            onClick={()=>setSelectedBillingCycle('yearly')}
          >
            {selectedBillingCycle==='yearly'
              ? 'Paket Dipilih'
              : 'Pilih Tahunan'}
          </button>
        </div>
      </div>

      {selectedBillingCycle && (
        <div className="panel" style={{marginTop:'20px'}}>
          <h3>Tujuan Pembayaran</h3>

          <p className="muted tiny">
            Silakan transfer sesuai paket yang Anda pilih.
          </p>

          <div className="settingrow">
            <span className="muted">Paket</span>
            <b>
              {selectedBillingCycle==='monthly'
                ? 'Premium Bulanan'
                : 'Premium Tahunan'}
            </b>
          </div>

          <div className="settingrow">
            <span className="muted">Total Pembayaran</span>
            <b style={{color:'#e8c16a'}}>
              {selectedBillingCycle==='monthly'
                ? 'Rp29.000'
                : 'Rp249.000'}
            </b>
          </div>

          <div style={{
            borderTop:'1px solid var(--line)',
            marginTop:'15px',
            paddingTop:'15px'
          }}>
            <h3>Rekening dan E-Wallet Tersedia</h3>

            {paymentDestinationsLoading ? (
              <p className="muted">
                Memuat tujuan pembayaran...
              </p>
            ) : paymentDestinationsError ? (
              <p style={{color:'#e87985'}}>
                {paymentDestinationsError}
              </p>
            ) : paymentDestinations.length===0 ? (
              <p className="muted">
                Belum ada rekening atau e-wallet yang tersedia.
                Silakan hubungi Customer Service.
              </p>
            ) : (
              <div style={{
                display:'grid',
                gap:'12px',
                marginTop:'12px'
              }}>
                {paymentDestinations.map(destination=>(
                  <div
                    key={destination.id}
                    className="panel"
                    onClick={()=>setSelectedPaymentDestinationId(destination.id)}
                    style={{
                      border:selectedPaymentDestinationId===destination.id
                        ? '2px solid #e8c16a'
                        : '1px solid var(--line)',
                      padding:'15px',
                      cursor:'pointer'
                    }}
                  >
                    <h3 style={{marginTop:0}}>
                      {{
                        bca:'Bank BCA',
                        seabank:'SeaBank',
                        jago:'Bank Jago',
                        neobank:'NeoBank',
                        dana:'DANA',
                        gopay:'GoPay'
                      }[destination.provider_code] ||
                        destination.provider_code}
                    </h3>

<p className="muted tiny">Nama Pemilik</p>
<b>{destination.account_name}</b>

<p className="muted tiny" style={{ marginTop:'12px' }}>
  Nomor Rekening / E-Wallet
</p>

<div style={{
  display:'flex',
  alignItems:'center',
  justifyContent:'space-between',
  gap:'12px',
  flexWrap:'wrap'
}}>
  <b style={{
    fontSize:'18px',
    letterSpacing:'1px'
  }}>
    {`•••• •••• ${String(destination.account_number || '').slice(-4)}`}
  </b>

  <button
    type="button"
    onClick={async () => {
      try {
        await navigator.clipboard.writeText(
          String(destination.account_number || '')
        )
        alert('Nomor rekening berhasil disalin!')
      } catch (err) {
        alert('Gagal menyalin nomor rekening.')
      }
    }}
    style={{
      padding:'8px 13px',
      borderRadius:'8px',
      border:'1px solid #c49a42',
      background:'transparent',
      color:'#c49a42',
      cursor:'pointer',
      display:'flex',
      alignItems:'center',
      gap:'6px'
    }}
  >
    <Copy size={15} />
    Salin
  </button>
</div>

                    {destination.instructions && (
                      <p className="muted tiny" style={{
                        marginTop:'12px'
                      }}>
                        {destination.instructions}
                      </p>
                    )}

                    <p style={{
                      color:selectedPaymentDestinationId===destination.id
                        ? '#e8c16a'
                        : 'var(--muted)',
                      fontWeight:600,
                      marginBottom:0
                    }}>
                      {selectedPaymentDestinationId===destination.id
                        ? '✓ Rekening Dipilih'
                        : 'Pilih Rekening Ini'}
                    </p>
                  </div>
                ))}
              </div>
            )}



{paymentDestinations.length > 0 && (
  <button
    type="button"
    className="primary"
    onClick={createPremiumPaymentRequest}
    disabled={
      creatingPaymentRequest ||
      !selectedPaymentDestinationId ||
      !selectedBillingCycle ||
      paymentDestinationsLoading
    }
    style={{
      width:'100%',
      marginTop:'18px'
    }}
  >
    {creatingPaymentRequest
      ? 'Memproses...'
      : 'Buat Permintaan Pembayaran'}
  </button>
)}
          </div>
        </div>
      )}

{paymentRequestId && (
  <div className="panel" style={{
    marginTop:'20px',
    border:'1px solid #e8c16a',
    padding:'18px'
  }}>
    <h3 style={{color:'#e8c16a'}}>
      Permintaan Pembayaran Anda
    </h3>

    {loadingPaymentRequest ? (
      <p className="muted">
        Memuat detail pembayaran...
      </p>
    ) : paymentRequestDetails ? (
      <>
        <p className="muted tiny">
          Silakan transfer sesuai detail pembayaran berikut.
        </p>

        <div className="settingrow">
          <span className="muted">ID Permintaan</span>
          <b style={{
            fontSize:'12px',
            wordBreak:'break-all'
          }}>
            {paymentRequestDetails.id}
          </b>
        </div>

        <div className="settingrow">
          <span className="muted">Paket</span>
          <b>
            Premium {paymentRequestDetails.billing_cycle === 'monthly'
              ? 'Bulanan'
              : 'Tahunan'}
          </b>
        </div>

        <div className="settingrow">
          <span className="muted">Total Pembayaran</span>
          <b style={{color:'#e8c16a'}}>
            {Number(paymentRequestDetails.amount).toLocaleString(
              'id-ID',
              {
                style:'currency',
                currency:'IDR',
                maximumFractionDigits:0
              }
            )}
          </b>
        </div>

        <div style={{
          borderTop:'1px solid var(--line)',
          marginTop:'15px',
          paddingTop:'15px'
        }}>
          <h4>Rekening Tujuan</h4>

          <div className="settingrow">
            <span className="muted">Bank / Dompet Digital</span>
            <b>
              {(paymentRequestDetails.destination_provider_code || '').toUpperCase()}
            </b>
          </div>

          <div className="settingrow">
            <span className="muted">Nomor Rekening</span>
            <b>{paymentRequestDetails.destination_account_number}</b>
          </div>

          <div className="settingrow">
            <span className="muted">Nama Pemilik</span>
            <b>{paymentRequestDetails.destination_account_name}</b>
          </div>

          {paymentRequestDetails.destination_instructions && (
            <p className="muted tiny">
              {paymentRequestDetails.destination_instructions}
            </p>
          )}
        </div>

        <div className="settingrow">
          <span className="muted">Status</span>
          <b style={{color:'#e8c16a'}}>
            {{
              pending_payment:'Menunggu Pembayaran',
              pending_verification:'Menunggu Verifikasi',
              approved:'Disetujui',
              rejected:'Ditolak',
              expired:'Kedaluwarsa'
            }[paymentRequestDetails.status] || paymentRequestDetails.status}
          </b>
        </div>

{paymentRequestDetails.status === 'pending_payment' && (
  <div style={{
    borderTop:'1px solid var(--line)',
    marginTop:'18px',
    paddingTop:'18px'
  }}>
    <h4>Upload Bukti Transfer</h4>

    <p className="muted tiny">
      Silakan lampirkan bukti transfer setelah melakukan pembayaran.
      Format JPG, PNG, atau PDF. Maksimal 5 MB.
    </p>

    <input
      type="file"
      accept="image/jpeg,image/png,application/pdf"
      onChange={(e)=>{
        setPaymentReceiptFile(
          e.target.files?.[0] || null
        );
      }}
      style={{
        width:'100%',
        margin:'12px 0'
      }}
    />

    {paymentReceiptFile && (
      <p className="muted tiny">
        File dipilih: {paymentReceiptFile.name}
      </p>
    )}

    <button
      type="button"
      className="primary"
      onClick={uploadPremiumPaymentReceipt}
      disabled={
        uploadingPaymentReceipt ||
        !paymentReceiptFile
      }
      style={{width:'100%'}}
    >
      {uploadingPaymentReceipt
        ? 'Mengunggah Bukti Transfer...'
        : 'Kirim Bukti Transfer'}
    </button>
  </div>
)}

{paymentRequestDetails.status === 'pending_verification' && (
  <p className="muted" style={{marginTop:'18px'}}>
    Bukti transfer sudah dikirim. Silakan menunggu
    verifikasi dari FinancePro Admin.
  </p>
)}

        <div className="settingrow">
          <span className="muted">Batas Pembayaran</span>
          <b>
            {paymentRequestDetails.payment_deadline
              ? new Date(paymentRequestDetails.payment_deadline).toLocaleString('id-ID')
              : '-'}
          </b>
        </div>
      </>
    ) : (
      <p className="muted">
        Detail pembayaran belum berhasil dimuat.
      </p>
    )}
  </div>
)}
      <div style={{
        marginTop:'20px',
        padding:'15px',
        background:'var(--bg)',
        borderRadius:'10px'
      }}>
        <h3>Keuntungan Premium</h3>
        <ul className="muted">
          <li>Rekening bank tanpa batas.</li>
          <li>Kategori pemasukan dan pengeluaran tanpa batas.</li>
          <li>Manajemen pengguna dan Staff bisnis.</li>
          <li>Backup dan Restore data.</li>
          <li>Akses seluruh fitur Premium FinancePro.</li>
        </ul>
        <p className="muted tiny">
          Pembayaran satu kali untuk masa berlangganan yang dipilih.
          Tidak ada perpanjangan atau penagihan otomatis.
        </p>
      </div>
      </>
)}
    </div>
  </div>
)}    
 {page==='settings'&&<div className="settingsgrid">

<div className="panel">
  <h3>Status Langganan FinancePro</h3>

  <div style={{
    display:'flex',
    justifyContent:'space-between',
    alignItems:'center',
    gap:'12px',
    flexWrap:'wrap',
    marginTop:'15px'
  }}>
    <div>

<h2 style={{
  margin:'0 0 7px',
  color: isOwner ? '#e8c16a' :
    (isPremium || membership) ? '#60c69b' : '#b7c4d5'
}}>
  {isOwner
    ? 'OWNER'
    : membership
      ? 'STAFF'
      : isPremium
        ? 'PREMIUM'
        : 'FREE'}
</h2>



<p className="muted tiny">
  {isOwner
    ? 'Anda memiliki akses penuh sebagai Owner FinancePro.'
    : membership
      ? 'Anda terdaftar sebagai Staff pada bisnis Owner FinancePro.'
      : isPremium
        ? 'Anda sedang menikmati seluruh fitur Premium FinancePro.'
        : isExpired
          ? 'Masa langganan Premium Anda telah berakhir.'
          : 'Anda sedang menggunakan paket Free FinancePro.'}
</p>
</div>

<span style={{
  padding:'7px 13px',
  borderRadius:'20px',
  fontSize:'12px',
  fontWeight:700,
  background: isOwner || isPremium || membership
    ? '#173d32' : '#293950',
  color: isOwner || isPremium || membership
    ? '#60c69b' : '#b7c4d5'
}}>
  {isOwner
    ? 'AKSES OWNER'
    : membership
      ? 'AKSES STAFF'
      : isPremium
        ? 'PREMIUM AKTIF'
        : isExpired
          ? 'KEDALUWARSA'
          : 'FREE AKTIF'}
</span>
  </div>

  {!isOwner && subscription?.plan === 'premium' && (
    <div style={{
      borderTop:'1px solid var(--line)',
      marginTop:'18px',
      paddingTop:'15px'
    }}>
      <p className="settingrow">
        <span className="muted">Jenis Paket</span>
        <b>
          {subscription.billing_cycle === 'yearly'
            ? 'Tahunan'
            : subscription.billing_cycle === 'monthly'
              ? 'Bulanan'
              : 'Premium'}
        </b>
      </p>

      <p className="settingrow">
        <span className="muted">Berlaku Sampai</span>
        <b>
          {subscription.current_period_end
            ? new Date(subscription.current_period_end)
                .toLocaleDateString('id-ID', {
                  day:'numeric',
                  month:'long',
                  year:'numeric'
                })
            : 'Tidak terbatas'}
        </b>
      </p>

      <p className="muted tiny">
        Perpanjangan otomatis tidak aktif.
      </p>
    </div>
  )}
</div>

<div className="panel"><h3>Kategori Pemasukan</h3>
   {cats.filter(c=>c.type==='income').map(c=>
  <p className="settingrow" key={c.id}>
    <span>{c.name}</span>
    <button
      type="button"
      className="secondary deletebtn"
      onClick={()=>deleteCat(c.id,c.name)}
    >
      <Trash2 size={14}/> Hapus
    </button>
  </p>
)}<button className="secondary" onClick={()=>open('category',{type:'income'})}>＋ Tambah Kategori</button></div><div className="panel"><h3>Kategori Pengeluaran</h3>{cats.filter(c=>c.type==='expense').map(c=>
  <p className="settingrow" key={c.id}>
    <span>{c.name}</span>
    <button
      type="button"
      className="secondary deletebtn"
      onClick={()=>deleteCat(c.id,c.name)}
    >
      <Trash2 size={14}/> Hapus
    </button>
  </p>
)}<button className="secondary" onClick={()=>open('category',{type:'expense'})}>＋ Tambah Kategori</button></div><div className="panel"><h3>Pengguna</h3>{users.map(u=><p className="settingrow">{u.full_name||u.email} · {u.role}</p>)}<p className="muted tiny">Pembuatan akun autentikasi dilakukan melalui Supabase Authentication. Profil user dikelola sesuai kebijakan database.</p></div>
<div className="panel">
  <h3>Tema Warna</h3>
  <p className="muted tiny">
    Pilih warna tampilan FinancePro sesuai selera.
  </p>

  <div style={{
    display:'grid',
    gridTemplateColumns:'repeat(2,minmax(0,1fr))',
    gap:'10px',
    marginTop:'18px'
  }}>
    {[
      {id:'ocean',name:'Ocean Blue',color:'#38bdf8'},
      {id:'emerald',name:'Emerald',color:'#34d399'},
      {id:'purple',name:'Royal Purple',color:'#a78bfa'},
      {id:'rose',name:'Rose',color:'#fb859f'},
      {id:'gold',name:'Luxury Gold',color:'#fbbf24'},
{id:'slate',name:'Slate',color:'#90a4ae'},
{id:'midnight',name:'Midnight Emerald',color:'#6ee7b7'}
].map(t=>(
      <button
        key={t.id}
        className="secondary"
        onClick={()=>setColorTheme(t.id)}
        style={{
          display:'flex',
          alignItems:'center',
          gap:'9px',
          justifyContent:'flex-start',
          border:colorTheme===t.id
            ? `2px solid ${t.color}`
            : '1px solid var(--line)',
          padding:'12px'
        }}
      >
        <span style={{
          width:'17px',
          height:'17px',
          borderRadius:'50%',
          background:t.color,
          flexShrink:0
        }}/>
        {t.name}
        {colorTheme===t.id?' ✓':''}
      </button>
    ))}
  </div>

  <div style={{
    marginTop:'20px',
    borderTop:'1px solid var(--line)',
    paddingTop:'15px'
  }}>
    <h3>Mode Tampilan</h3>
    <button
      className="secondary"
      onClick={()=>setDark(true)}
    >
      Dark Glossy
    </button>
    {' '}
    <button
      className="secondary"
      onClick={()=>setDark(false)}
    >
      Light Elegant
    </button>
  </div>
</div>
</div>}

{page==='reports'&&<div className="panel">
  <h3>Laporan Keuangan</h3>
 <div style={{
  marginTop:'15px',
  marginBottom:'20px',
  maxWidth:'250px'
}}>
  <label>
    Pilih Periode Laporan
    <input
      type="month"
      value={reportMonth}
      onChange={e=>setReportMonth(e.target.value)}
    />
  </label>
</div>
  <p className="muted tiny">Ringkasan keuangan berdasarkan transaksi yang tercatat.</p>

  {(() => {
const reportTx = tx.filter(t =>
  String(t.transaction_date || '').slice(0,7) === reportMonth
);

const income = reportTx
  .filter(t=>t.type==='income')
  .reduce((sum,t)=>sum+Number(t.amount||0),0);

const expense = reportTx
  .filter(t=>t.type==='expense')
  .reduce((sum,t)=>sum+Number(t.amount||0),0);
 const maxValue = Math.max(income, expense, 1);
    const rupiah = n => new Intl.NumberFormat('id-ID',{
      style:'currency',
      currency:'IDR',
      maximumFractionDigits:0
    }).format(n);

const categoryTotals = cats
  .filter(c=>c.type==='expense')
  .map(c=>({
    name:c.name,
    total:reportTx
      .filter(t=>t.type==='expense'&&t.category_id===c.id)
      .reduce((sum,t)=>sum+Number(t.amount||0),0)
  }))
  .filter(c=>c.total>0)
  .sort((a,b)=>b.total-a.total);
 
const incomeCategoryTotals = cats
  .filter(c => c.type === 'income')
  .map(c => ({
    id: c.id,
    name: c.name,
    total: reportTx
      .filter(t =>
        t.type === 'income' &&
        t.category_id === c.id
      )
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  }))
  .filter(c => c.total > 0)
  .sort((a, b) => b.total - a.total);

const expenseCategoryTotals = cats
  .filter(c => c.type === 'expense')
  .map(c => ({
    id: c.id,
    name: c.name,
    total: reportTx
      .filter(t =>
        t.type === 'expense' &&
        t.category_id === c.id
      )
      .reduce((sum, t) => sum + Number(t.amount || 0), 0)
  }))
  .filter(c => c.total > 0)
  .sort((a, b) => b.total - a.total);
 
const donutColors = [
  '#e8c16a',
  '#8fa9c7',
  '#91b8a0',
  '#c69bb5',
  '#d69a82',
  '#9c9bc7',
  '#a8aaa8',
  '#c2b18c'
];

const categoryDonutGradient = (items) => {
  const total = items.reduce(
    (sum, item) => sum + item.total, 0
  );

  if (!total) {
    return 'conic-gradient(var(--border) 0deg 360deg)';
  }

  let current = 0;

  const stops = items.map((item, index) => {
    const start = current;
    current += (item.total / total) * 360;

    return `${donutColors[index % donutColors.length]} ${start}deg ${current}deg`;
  });

  return `conic-gradient(${stops.join(', ')})`;
};

 const monthlyTotals = Array.from({length:12},(_,i)=>{
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth()-(11-i));

  const key = d.getFullYear()+'-'+
    String(d.getMonth()+1).padStart(2,'0');

  const monthTx = tx.filter(t =>
    String(t.transaction_date || '').slice(0,7) === key
  );

  return {
    label:d.toLocaleDateString('id-ID',{
      month:'short',
      year:'2-digit'
    }),
    income:monthTx
      .filter(t=>t.type==='income')
      .reduce((sum,t)=>sum+Number(t.amount||0),0),
    expense:monthTx
      .filter(t=>t.type==='expense')
      .reduce((sum,t)=>sum+Number(t.amount||0),0)
  };
});

const maxMonthlyValue = Math.max(
  ...monthlyTotals.flatMap(m=>[m.income,m.expense]),
  1
);

const exportExcel = () => {
  const reportIncome = reportTx
    .filter(t => t.type === 'income')
    .reduce((s,t) => s + Number(t.amount || 0), 0);

  const reportExpense = reportTx
    .filter(t => t.type === 'expense')
    .reduce((s,t) => s + Number(t.amount || 0), 0);

  const netBalance = reportIncome - reportExpense;

  const moneyExcel = n =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(n);

  const safe = value =>
    String(value ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  const rows = reportTx.map((t, i) => {
    const category = cats.find(c => c.id === t.category_id);
    const bank = banks.find(b => b.id === t.bank_id);

    return `
      <tr>
        <td>${i + 1}</td>
        <td>${safe(t.transaction_date)}</td>
        <td>${safe(t.description || '-')}</td>
        <td>${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</td>
        <td>${safe(category?.name || '-')}</td>
        <td>${safe(bank?.name || '-')}</td>
        <td class="amount">${Number(t.amount || 0)}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          color: #1e293b;
        }

        .title {
          background: #142137;
          color: #e8c16a;
          font-size: 22px;
          font-weight: bold;
          padding: 18px;
        }

        .subtitle {
          color: #64748b;
          padding: 10px;
        }

        .summary {
          background: #142137;
          color: #ffffff;
          font-weight: bold;
          padding: 12px;
        }

        .income {
          background: #dcfce7;
          color: #15803d;
          font-weight: bold;
        }

        .expense {
          background: #fee2e2;
          color: #b91c1c;
          font-weight: bold;
        }

        .balance {
          background: #fef3c7;
          color: #92400e;
          font-weight: bold;
        }

        table {
          border-collapse: collapse;
          width: 100%;
        }

        th {
          background: #142137;
          color: #e8c16a;
          padding: 12px;
          border: 1px solid #b9a77e;
          font-weight: bold;
        }

        td {
          padding: 9px;
          border: 1px solid #d5dce5;
        }

        tr:nth-child(even) {
          background: #f1f5f9;
        }

        .amount {
          text-align: right;
          mso-number-format: "#,##0";
        }
      </style>
    </head>

    <body>
      <table>
        <tr>
          <td colspan="7" class="title">
            FINANCEPRO - LAPORAN KEUANGAN
          </td>
        </tr>

        <tr>
          <td colspan="7" class="subtitle">
            Periode Laporan: ${safe(reportMonth)}
          </td>
        </tr>

        <tr><td colspan="7"></td></tr>

        <tr>
          <td colspan="2" class="summary">TOTAL PEMASUKAN</td>
          <td colspan="2" class="income">${moneyExcel(reportIncome)}</td>
          <td colspan="3"></td>
        </tr>

        <tr>
          <td colspan="2" class="summary">TOTAL PENGELUARAN</td>
          <td colspan="2" class="expense">${moneyExcel(reportExpense)}</td>
          <td colspan="3"></td>
        </tr>

        <tr>
          <td colspan="2" class="summary">SALDO BERSIH PERIODE</td>
          <td colspan="2" class="balance">${moneyExcel(netBalance)}</td>
          <td colspan="3"></td>
        </tr>

        <tr><td colspan="7"></td></tr>

        <tr>
          <td colspan="7" class="title">
            DETAIL REKAP TRANSAKSI
          </td>
        </tr>

        <tr>
          <th>No</th>
          <th>Tanggal</th>
          <th>Keterangan</th>
          <th>Jenis</th>
          <th>Kategori</th>
          <th>Rekening</th>
          <th>Nominal (Rp)</th>
        </tr>

        ${rows}
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(
    ['\ufeff', html],
    { type: 'application/vnd.ms-excel;charset=utf-8;' }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  a.href = url;
  a.download = `FinancePro-Laporan-${reportMonth}.xls`;

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  URL.revokeObjectURL(url);
};


const exportPDF = () => {
  const printWindow = window.open('', '_blank');

  if (!printWindow) {
    notify('Izinkan pop-up browser untuk mencetak laporan.');
    return;
  }

  const reportIncome = reportTx
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  const reportExpense = reportTx
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  const netBalance = reportIncome - reportExpense;

  const moneyPDF = n =>
    'Rp ' + Number(n || 0).toLocaleString('id-ID');

  const safe = value =>
    String(value ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  const rows = reportTx.map((t, i) => {
    const category = cats.find(c => c.id === t.category_id);
    const bank = banks.find(b => b.id === t.bank_id);

    return `
      <tr>
        <td>${i + 1}</td>
        <td>${safe(t.transaction_date || '-')}</td>
        <td>${safe(t.description || '-')}</td>
        <td class="${t.type === 'income' ? 'income' : 'expense'}">
          ${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
        </td>
        <td>${safe(category?.name || '-')}</td>
        <td>${safe(bank?.name || '-')}</td>
        <td class="amount">${moneyPDF(t.amount)}</td>
      </tr>
    `;
  }).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Laporan FinancePro</title>

      <style>
        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          padding: 30px;
          color: #1e293b;
          background: #fff;
        }

        .header {
          background: #142137;
          color: #e8c16a;
          padding: 25px;
          border-radius: 10px;
        }

        .header h1 {
          margin: 0;
          font-size: 26px;
          letter-spacing: 1px;
        }

        .header p {
          margin: 8px 0 0;
          color: #d5dce5;
          font-size: 12px;
        }

        .period {
          margin-top: 22px;
          font-size: 13px;
          color: #64748b;
        }

        .summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 22px 0;
        }

        .summary-card {
          border: 1px solid #d5dce5;
          border-radius: 9px;
          padding: 14px;
        }

        .summary-card small {
          display: block;
          color: #64748b;
          font-size: 11px;
          margin-bottom: 9px;
        }

        .summary-card strong {
          font-size: 15px;
        }

        .income {
          color: #15803d;
          font-weight: bold;
        }

        .expense {
          color: #b91c1c;
          font-weight: bold;
        }

        .balance {
          color: #a16207;
          font-weight: bold;
        }

        h3 {
          margin-top: 28px;
          color: #142137;
          font-size: 16px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 14px;
        }

        th {
          background: #142137;
          color: #e8c16a;
          padding: 11px 8px;
          border: 1px solid #b9a77e;
          font-size: 11px;
          text-align: left;
        }

        td {
          padding: 9px 8px;
          border: 1px solid #d5dce5;
          font-size: 10px;
        }

        tbody tr:nth-child(even) {
          background: #f1f5f9;
        }

        .amount {
          text-align: right;
          white-space: nowrap;
        }

        .footer {
          margin-top: 30px;
          padding-top: 12px;
          border-top: 1px solid #d5dce5;
          color: #64748b;
          font-size: 10px;
          text-align: center;
        }

        @page {
          size: A4 landscape;
          margin: 15mm;
        }

        @media print {
          body {
            padding: 0;
          }

          .header {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          th, tbody tr:nth-child(even) {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .summary-card {
            break-inside: avoid;
          }

          tr {
            break-inside: avoid;
          }
        }
      </style>
    </head>

    <body>
      <div class="header">
        <h1>FINANCEPRO</h1>
        <p>PROFESSIONAL FINANCIAL REPORT</p>
      </div>

      <div class="period">
        Periode Laporan: <b>${safe(reportMonth)}</b>
      </div>

      <div class="summary">
        <div class="summary-card">
          <small>TOTAL PEMASUKAN</small>
          <strong class="income">${moneyPDF(reportIncome)}</strong>
        </div>

        <div class="summary-card">
          <small>TOTAL PENGELUARAN</small>
          <strong class="expense">${moneyPDF(reportExpense)}</strong>
        </div>

        <div class="summary-card">
          <small>SALDO BERSIH PERIODE</small>
          <strong class="balance">${moneyPDF(netBalance)}</strong>
        </div>
      </div>

      <h3>Rincian Rekap Transaksi</h3>

      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>Tanggal</th>
            <th>Keterangan</th>
            <th>Jenis</th>
            <th>Kategori</th>
            <th>Rekening</th>
            <th>Nominal</th>
          </tr>
        </thead>

        <tbody>
          ${rows || '<tr><td colspan="7">Tidak ada transaksi.</td></tr>'}
        </tbody>
      </table>

      <div class="footer">
        FinancePro — Laporan Keuangan | Dokumen dibuat secara otomatis
      </div>

      <script>
        window.onload = function() {
          window.print();
        };
      <\/script>
    </body>
    </html>
  `);

  printWindow.document.close();
};



    return <>
     <div style={{
  display:'flex',
  justifyContent:'flex-end',
  marginBottom:'15px'
}}>
<div style={{
  display:'flex',
  justifyContent:'flex-end',
  gap:'10px',
  flexWrap:'wrap',
  marginBottom:'15px'
}}>
  <button
    className="primary"
    onClick={exportExcel}
  >
    <LockKeyhole size={16}/>
    Export Excel
  </button>

  <button
    className="primary"
    onClick={exportPDF}
  >
    <LockKeyhole size={16}/>
    Export PDF
  </button>
</div>
     </div>
      <div className="stats" style={{marginTop:'20px'}}>
        <div className="panel">
          <p className="muted tiny">Total Pemasukan</p>
          <h3 style={{color:'#16a34a'}}>{rupiah(income)}</h3>
        </div>
        <div className="panel">
          <p className="muted tiny">Total Pengeluaran</p>
          <h3 style={{color:'#dc2626'}}>{rupiah(expense)}</h3>
        </div>
        <div className="panel">
          <p className="muted tiny">Selisih Bersih</p>
          <h3>{rupiah(income-expense)}</h3>
        </div>
      </div>
<h3 style={{marginTop:'25px'}}>Grafik Pemasukan dan Pengeluaran</h3>

<div style={{marginTop:'18px'}}>
  <div style={{marginBottom:'18px'}}>
    <div className="settingrow">
      <b style={{color:'#16a34a'}}>Pemasukan</b>
      <b>{rupiah(income)}</b>
    </div>
    <div style={{
      width:'100%',
      height:'14px',
      background:'var(--border)',
      borderRadius:'10px',
      overflow:'hidden'
    }}>
      <div style={{
        width:`${income/maxValue*100}%`,
        height:'100%',
        background:'#16a34a',
        borderRadius:'10px'
      }}/>
    </div>
  </div>

  <div style={{marginBottom:'18px'}}>
    <div className="settingrow">
      <b style={{color:'#dc2626'}}>Pengeluaran</b>
      <b>{rupiah(expense)}</b>
    </div>
    <div style={{
      width:'100%',
      height:'14px',
      background:'var(--border)',
      borderRadius:'10px',
      overflow:'hidden'
    }}>
      <div style={{
        width:`${expense/maxValue*100}%`,
        height:'100%',
        background:'#dc2626',
        borderRadius:'10px'
      }}/>
    </div>
  </div>
</div>
     
<div className="category-donuts">
  {[
    {
      title: 'Rincian Pemasukan',
      items: incomeCategoryTotals,
      total: income,
      color: '#16a34a'
    },
    {
      title: 'Rincian Pengeluaran',
      items: expenseCategoryTotals,
      total: expense,
      color: '#dc2626'
    }
  ].map((chart, chartIndex) => (
    <div className="panel category-donut-panel" key={chartIndex}>
      <h3>{chart.title}</h3>

      <div className="category-donut-wrap">
        <div
          className="category-donut"
          style={{
            background: categoryDonutGradient(chart.items)
          }}
        >
          <div className="category-donut-center">
            <span className="muted tiny">Total</span>
            <b style={{color: chart.color}}>
              {rupiah(chart.total)}
            </b>
          </div>
        </div>
      </div>

      {chart.items.length > 0 ? (
        <div className="category-donut-legend">
          {chart.items.map((item, index) => (
            <div className="category-donut-item" key={item.id}>
              <div className="category-donut-name">
                <span
                  className="category-donut-dot"
                  style={{
                    background: donutColors[index % donutColors.length]
                  }}
                />
                <span>{item.name}</span>
              </div>

              <div className="category-donut-value">
                <b>{rupiah(item.total)}</b>
                <span className="muted tiny">
                  {chart.total > 0
                    ? ((item.total / chart.total) * 100).toFixed(1)
                    : 0}%
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="muted tiny" style={{textAlign:'center'}}>
          Belum ada transaksi pada periode ini.
        </p>
      )}
    </div>
  ))}
</div>
     <h3 style={{marginTop:'25px'}}>Tren Keuangan 12 Bulan Terakhir</h3>

<div style={{marginTop:'18px'}}>
  <div style={{
    display:'flex',
    gap:'18px',
    marginBottom:'15px',
    flexWrap:'wrap'
  }}>
    <span style={{color:'#16a34a'}}>● Pemasukan</span>
    <span style={{color:'#dc2626'}}>● Pengeluaran</span>
  </div>

  {monthlyTotals.map((m,i)=>(
    <div key={i} style={{marginBottom:'16px'}}>
      <b className="tiny">{m.label}</b>

      <div style={{
        display:'flex',
        flexDirection:'column',
        gap:'5px',
        marginTop:'6px'
      }}>
        <div style={{
          width:`${m.income/maxMonthlyValue*100}%`,
          minWidth:m.income>0?'3px':'0',
          height:'12px',
          background:'#16a34a',
          borderRadius:'5px'
        }}/>

        <div style={{
          width:`${m.expense/maxMonthlyValue*100}%`,
          minWidth:m.expense>0?'3px':'0',
          height:'12px',
          background:'#dc2626',
          borderRadius:'5px'
        }}/>
      </div>

      <div className="muted tiny" style={{marginTop:'4px'}}>
        Masuk: {rupiah(m.income)} · Keluar: {rupiah(m.expense)}
      </div>
    </div>
  ))}
</div>
     <h3 style={{marginTop:'25px'}}>Pengeluaran Berdasarkan Kategori</h3>

      {categoryTotals.length===0
        ? <p className="muted">Belum ada data pengeluaran.</p>
        : categoryTotals.map(c=>(
          <div className="settingrow" key={c.name}>
            <b>{c.name}</b>
            <b>{rupiah(c.total)}</b>
          </div>
        ))
      }

      <h3 style={{marginTop:'25px'}}>Saldo Rekening Bank</h3>

      {banks.length===0
        ? <p className="muted">Belum ada rekening bank.</p>
        : banks.map(b=>(
          <div className="settingrow" key={b.id}>
            <b>{b.name}</b>
            <b>{rupiah(Number(b.balance||0))}</b>
          </div>
        ))
      }
    </>;
  })()}
</div>}
{page==='users'&&<div className="panel">
  <div style={{
    display:'flex',
    justifyContent:'space-between',
    alignItems:'center',
    gap:'12px',
    flexWrap:'wrap'
  }}>
    <div>
      <h3>Manajemen Pengguna</h3>
      <p className="muted tiny">Kelola akun dan hak akses Staff FinancePro.</p>
    </div>
    <button className="primary" onClick={()=>open('user')}>
      <Plus size={16}/> Tambah Pengguna
    </button>
  </div>

  <div style={{marginTop:'20px'}}>
{users.length===0
  ? <p className="muted">Belum ada pengguna Staff.</p>
  : users.map(u=>(
   <div
    className="settingrow"
    key={u.id}
    style={{
      display:'flex',
      justifyContent:'space-between',
      alignItems:'center',
      gap:'12px',
      flexWrap:'wrap'
    }}
  >
    <div>
      <b>{u.full_name||u.username||u.email}</b>
      <p className="muted tiny">
        @{u.username||'-'} · {u.role}
      </p>
      <span className="muted tiny">
        {u.is_active===false?'Nonaktif':'Aktif'}
      </span>
    </div>

{u.role !== 'owner' && (
  <div style={{
    display:'flex',
    gap:'8px',
    flexWrap:'wrap'
  }}>
    <button
      type="button"
      className="secondary"
      onClick={()=>editUser(u)}
    >
      Edit Hak Akses
    </button>

    <button
      type="button"
      className="danger"
      onClick={()=>deleteUser(
        u.id,
        u.full_name||u.username||u.email
      )}
    >
      Hapus
    </button>
  </div>
)}

  </div>
))
     
    }
  </div>
</div>}
{page==='security'&&<div className="panel">
  <h3>Keamanan Akun</h3>
  <p className="muted tiny">
    Lindungi akun FinancePro dengan verifikasi dua langkah (2FA).
  </p>

<div className="settingrow">
  <div>
    <b>Kunci Aplikasi FinancePro</b>
    <p className="muted tiny">
      Lindungi aplikasi dengan PIN 6 digit dan penguncian otomatis setelah 5 menit tidak aktif.
    </p>
  </div>

  <div style={{
    display:'flex',
    alignItems:'center',
    gap:'10px',
    flexWrap:'wrap'
  }}>
    <span className="muted tiny">
      {appPinEnabled ? 'Aktif' : 'Tidak aktif'}
    </span>

    {appPinEnabled ? (
      <button
        type="button"
        onClick={() => {
          setAppPinDisable(true);
          setAppPinInput('');
          setAppPinError('');
        }}
        style={{padding:'7px 12px'}}
      >
        Nonaktifkan
      </button>
    ) : (
      <button
        type="button"
        className="primary"
        onClick={() => {
          setAppPinSetup(true);
          setAppPinInput('');
          setAppPinConfirm('');
          setAppPinError('');
        }}
        style={{padding:'7px 12px'}}
      >
        Aktifkan
      </button>
    )}
  </div>
</div>
  
{!mfaQrCode && !mfaEnabled && (
  <button
    className="primary"
    onClick={startMFAEnrollment}
    disabled={mfaChecking}
  >
    {mfaChecking ? 'Memproses...' : 'Aktifkan 2FA'}
  </button>
)}

{mfaQrCode && (
  <div style={{marginTop:'20px'}}>
    <h4>Pindai QR Code</h4>
    <p className="muted tiny">
      Buka aplikasi Authenticator dan pindai QR Code berikut.
    </p>

    <img
      src={mfaQrCode}
      alt="QR Code 2FA FinancePro"
      style={{
        width:'200px',
        maxWidth:'100%',
        background:'#fff',
        padding:'12px',
        borderRadius:'12px'
      }}
    />

    <p className="muted tiny">Kode rahasia manual:</p>
    <p style={{wordBreak:'break-all'}}>{mfaSecret}</p>

    <form onSubmit={confirmMFAEnrollment}>
      <input
        type="text"
        placeholder="Masukkan kode OTP 6 digit"
        value={mfaCode}
        onChange={e=>setMfaCode(e.target.value)}
        inputMode="numeric"
        pattern="[0-9]{6}"
        maxLength="6"
        required
      />

      <button
        className="primary"
        disabled={mfaChecking}
      >
        {mfaChecking ? 'Memverifikasi...' : 'Konfirmasi Aktivasi 2FA'}
      </button>
    </form>
  </div>
)}
{/* MENU UBAH PASSWORD */}
<div style={{
  marginTop:'28px',
  paddingTop:'20px',
  borderTop:'1px solid var(--border)'
}}>
  <button
    type="button"
    className="settingrow"
    onClick={()=>setShowPasswordForm(!showPasswordForm)}
    style={{
      width:'100%',
      cursor:'pointer',
      textAlign:'left',
      background:'transparent',
      color:'inherit',
      border:'none'
    }}
  >
    <div>
      <b>Ubah Password</b>
      <p className="muted tiny">
        Perbarui password keamanan akun FinancePro.
      </p>
    </div>

    <span>
      {showPasswordForm ? 'Tutup ▲' : 'Buka ▼'}
    </span>
  </button>

  {showPasswordForm && (
<form
  onSubmit={changePassword}
  style={{
    marginTop:'18px',
    display:'flex',
    flexDirection:'column',
    alignItems:'stretch',
    gap:'12px'
  }}
>
  <input
        type="password"
        placeholder="Masukkan password lama"
        value={oldPassword}
        onChange={e=>setOldPassword(e.target.value)}
        autoComplete="current-password"
      style={{
    width:'100%',
    maxWidth:'450px',
    boxSizing:'border-box'
  }}
        required
      />

      <input
        type="password"
        placeholder="Masukkan password baru"
        value={newPassword}
        onChange={e=>setNewPassword(e.target.value)}
        minLength="8"
        autoComplete="new-password"
              style={{
    width:'100%',
    maxWidth:'450px',
    boxSizing:'border-box'
  }}
        required
      />

      <input
        type="password"
        placeholder="Konfirmasi password baru"
        value={confirmPassword}
        onChange={e=>setConfirmPassword(e.target.value)}
        minLength="8"
        autoComplete="new-password"
              style={{
    width:'100%',
    maxWidth:'450px',
    boxSizing:'border-box'
  }}
        required
      />

      <button
        type="submit"
        className="primary"
        disabled={passwordLoading}
      >
        {passwordLoading
          ? 'Memproses...'
          : 'Simpan Password Baru'}
      </button>
    </form>
  )}
</div>
  {mfaEnabled && !mfaQrCode && (
  <button
    className="danger"
    onClick={disableMFA}
    disabled={mfaChecking}
  >
    {mfaChecking ? 'Memproses...' : 'Nonaktifkan 2FA'}
  </button>
)}
</div>}

{page === 'backup' && (isOwner || (!membership && isPremium)) && (
  <div className="panel">
    <h3>Backup & Restore Data</h3>

    <p className="muted tiny">
      Kelola salinan data keuangan FinancePro untuk menjaga keamanan data.
    </p>

    <div className="settingrow" style={{marginTop:'25px'}}>
      <div>
        <b>Backup Data Keuangan</b>
        <p className="muted tiny">
          Unduh seluruh rekening, kategori, transaksi, dan transfer dalam format JSON.
        </p>
      </div>
      <Download size={22}/>
    </div>

    <button
      className="primary"
      style={{marginTop:'15px'}}
      onClick={exportBackup}
    >
      <Download size={16}/>
      Unduh Backup Data
    </button>

    <div className="notice" style={{marginTop:'25px'}}>
      Simpan file backup di tempat yang aman. File tersebut berisi data keuangan dan harus dijaga kerahasiaannya.
    </div>

    <div className="settingrow" style={{marginTop:'25px'}}>
      <div>
        <b>Restore Data</b>
        <p className="muted tiny">
          Pulihkan rekening, kategori, transaksi, dan transfer dari file backup JSON.
        </p>
      </div>
      <LockKeyhole size={22}/>
    </div>

    <input
      type="file"
      accept=".json,application/json"
      onChange={restoreBackup}
      style={{marginTop:'15px',width:'100%'}}
    />
  </div>
)}

 {modal&&<div className="overlay" onClick={()=>setModal('')}><form className="dialog" noValidate onClick={e=>e.stopPropagation()} 
onSubmit={handleModalSubmit}
><div className="dialoghead"><h2>{({income:'Input Pemasukan',expense:'Input Pengeluaran',editTx:'Edit Transaksi',transfer:'Pindah Dana',bank:'Tambah Bank',
editBank:'Edit Saldo Awal Bank',category:'Tambah Kategori',user:'Tambah User',
editUser:'Edit Hak Akses Staff'})[modal]}</h2><button type="button" className="iconbtn" onClick={()=>setModal('')}>×</button></div>

{(modal==='income'||modal==='expense'||modal==='editTx')&&<>
  {modal==='editTx'&&field('Jenis transaksi','type','text',[
    {value:'income',label:'Pemasukan'},
    {value:'expense',label:'Pengeluaran'}
  ])}
  {field('Tanggal','date','date')}
  {field('Nominal (Rp)','amount','number')}
  {field('Keterangan','description')}
  {field('Kategori','category_id','text',cats.filter(c=>c.type===form.type).map(c=>({value:c.id,label:c.name})))}
  {field('Rekening','bank_id','text',banks.map(b=>({value:b.id,label:b.name})))}
</>}
{modal==='transfer'&&<>
  {field('Tanggal','date','date')}
  {field('Nominal (Rp)','amount','number')}
  {field('Bank asal','from_bank_id','text',banks.map(b=>({value:b.id,label:b.name})))}
  {field('Bank tujuan','to_bank_id','text',banks.map(b=>({value:b.id,label:b.name})))}
  {field('Catatan','note')}
</>}

{(modal==='bank'||modal==='editBank')&&<>
  {modal==='bank'&&field('Nama bank','name')}
  {field('Saldo awal (Rp)','initial_balance','number')}
</>}

{modal==='category'&&<>
  {field('Nama kategori','name')}
  <p className="muted tiny">
    Kategori {form.type==='income'?'pemasukan':'pengeluaran'}
  </p>
</>}


{(modal==='user'||modal==='editUser')&&<>
  {field('Nama lengkap','full_name')}
  {field('Username','username')}

  {modal==='user'
    ? field('Password','password','password')
    : <label>
        Password baru (opsional)
        <input
          type="password"
          value={form.password||''}
          onChange={e=>setForm({
            ...form,
            password:e.target.value
          })}
          placeholder="Kosongkan jika tidak ingin mengubah"
        />
      </label>
  }

  {field('Role','role','text',[
    {value:'admin',label:'Admin'},
    {value:'finance',label:'Staff Keuangan'},
    {value:'viewer',label:'Viewer'}
  ])}

  <div style={{marginTop:'15px'}}>
    <b>Hak Akses Pengguna</b>
    <p className="muted tiny">
      Centang fitur yang boleh diakses.
    </p>

    {[
      ['dashboard','Dashboard'],
      ['banks','Rekening Bank'],
      ['categories','Kategori'],
      ['transactions','Transaksi'],
      ['transfers','Transfer'],
      ['budgets','Anggaran'],
      ['reports','Laporan'],
      ['settings','Pengaturan'],
      ['users','Manajemen Pengguna']
    ].map(([key,label])=>(
      <label key={key} style={{
        display:'flex',
        alignItems:'center',
        gap:'10px',
        marginTop:'10px'
      }}>
        <input
          type="checkbox"
        checked={
  form.permissions?.[key] === true ||
  form.permissions?.[`${key}.view`] === true
}
onChange={e=>setForm({
  ...form,
  permissions:{
    ...form.permissions,
    [key]:e.target.checked,
    [`${key}.view`]:e.target.checked
  }
})}
          style={{width:'16px',height:'16px'}}
        />
        {label}
      </label>
    ))}
  </div>
</>}
  
{(modal==='income'||modal==='expense'||modal==='editTx')&&(
  <div style={{margin:'15px 0'}}>
    <label style={{display:'block',marginBottom:'8px'}}>
      Lampiran Bukti Transaksi (JPG)
    </label>

    <input
      type="file"
      accept=".jpg,.jpeg,image/jpeg"
      onChange={e=>{
        const file=e.target.files?.[0];

        if(!file) return;

        if(file.type!=='image/jpeg'){
          notify('File harus berformat JPG/JPEG.');
          e.target.value='';
          return;
        }

        if(file.size>5*1024*1024){
          notify('Ukuran foto maksimal 5 MB.');
          e.target.value='';
          return;
        }

        setTransactionProof(file);
        setTransactionProofPreview(
          URL.createObjectURL(file)
        );
      }}
    />

{transactionProofPreview && (
  <div style={{
    position:'relative',
    marginTop:'12px',
    width:'100%',
    maxWidth:'400px'
  }}>
    <img
      src={transactionProofPreview}
      alt="Preview bukti transaksi"
      style={{
        width:'100%',
        maxHeight:'250px',
        objectFit:'contain',
        borderRadius:'10px',
        display:'block'
      }}
    />

    <button
      type="button"
      title="Hapus bukti transaksi"
      aria-label="Hapus bukti transaksi"
      onClick={() => {
        setTransactionProof(null);
        setTransactionProofPreview('');
        setForm(prev => ({
          ...prev,
          proof_path:''
        }));
      }}
      style={{
        position:'absolute',
        top:'0px',
        right:'0px',
        width:'30px',
        height:'30px',
        borderRadius:'50%',
        border:'none',
        background:'#e5484d',
        color:'#fff',
        fontSize:'20px',
        fontWeight:'700',
        cursor:'pointer',
        display:'flex',
        alignItems:'center',
        justifyContent:'center'
      }}
    >
      ×
    </button>
  </div>
)}
    <small className="muted">
      Opsional. Format JPG/JPEG, maksimal 5 MB.
    </small>
  </div>
)}
 
<button
  type="submit"
  className="primary wide"
  disabled={isSaving}
>
  {isSaving ? '⏳ Menyimpan...' : 'Simpan'}
</button>
</form></div>}
    
{/* LAYAR KUNCI FINANCEPRO */}
{(appLocked || appPinSetup || appPinDisable) && (
  <div style={{
    position:'fixed',
    inset:0,
    zIndex:99999,
    background:'var(--bg, #101820)',
    display:'flex',
    alignItems:'center',
    justifyContent:'center',
    padding:'20px'
  }}>
    <div style={{
      width:'100%',
      maxWidth:'380px',
      padding:'30px 24px',
      borderRadius:'18px',
      background:'var(--card, #1c2932)',
      border:'1px solid var(--border, #34434c)',
      textAlign:'center'
    }}>
      <div style={{fontSize:'42px',marginBottom:'12px'}}>
        🔐
      </div>

      <h2 style={{marginBottom:'8px'}}>
{appPinSetup
  ? 'Aktifkan PIN Keamanan'
  : appPinDisable
    ? 'Nonaktifkan Kunci Aplikasi'
    : 'FinancePro Terkunci'}
      </h2>

<p className="muted">
  {appPinSetup
    ? 'Buat PIN 6 digit untuk melindungi aplikasi.'
    : appPinDisable
      ? 'Masukkan PIN lama untuk menonaktifkan kunci aplikasi.'
      : 'Masukkan PIN untuk melanjutkan.'}
</p>
<input
  type="password"
  inputMode="numeric"
  maxLength={6}
  placeholder="Masukkan PIN 6 digit"
  value={appPinInput}
  onChange={e => {
    setAppPinInput(e.target.value.replace(/\D/g,'').slice(0,6));
    setAppPinError('');
  }}
  onKeyDown={e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (appPinSetup) {
        e.currentTarget.form?.elements.namedItem('appPinConfirm')?.focus();
      } else {
        unlockFinancePro();
      }
    }
  }}
  style={{
    width:'100%',
    boxSizing:'border-box',
    height:'48px',
    textAlign:'center',
    fontSize:'18px',
    letterSpacing:'4px',
    padding:'10px',
    marginTop:'15px'
  }}
/>

      
{appPinSetup && (
  <input
    type="password"
    name="appPinConfirm"
    inputMode="numeric"
    maxLength={6}
    placeholder="Ulangi PIN 6 digit"
    value={appPinConfirm}
    onChange={e => {
      setAppPinConfirm(e.target.value.replace(/\D/g,'').slice(0,6));
      setAppPinError('');
    }}
onKeyDown={e => {
  if (e.key === 'Enter') {
    e.preventDefault();

    if (!/^\d{6}$/.test(appPinInput)) {
      setAppPinError('PIN harus terdiri dari 6 angka.');
      return;
    }

    if (appPinInput !== appPinConfirm) {
      setAppPinError('Konfirmasi PIN tidak cocok.');
      return;
    }

    setAppLockTimePicker(true);
    setAppPinError('');
  }
}}
    style={{
      width:'100%',
      boxSizing:'border-box',
      height:'48px',
      textAlign:'center',
      fontSize:'18px',
      letterSpacing:'4px',
      padding:'10px',
      marginTop:'12px'
    }}
  />
)}
{appLockTimePicker && (
  <div style={{
    position:'fixed',
    inset:0,
    zIndex:100000,
    background:'rgba(0,0,0,0.88)',
    backdropFilter:'blur(8px)',
    WebkitBackdropFilter:'blur(8px)',
    display:'flex',
    alignItems:'center',
    justifyContent:'center',
    padding:'20px'
  }}>
    <div style={{
  background:'#17251f',
  color:'#ffffff',
  padding:'28px 24px',
  border:'2px solid #e8c16a',
  borderRadius:'18px',
  width:'100%',
  maxWidth:'360px',
  textAlign:'center',
  boxShadow:'0 0 35px rgba(232,193,106,0.25)'
}}>
      <h3>Penguncian Otomatis</h3>
      <p className="muted">
        Pilih waktu sebelum aplikasi terkunci otomatis.
      </p>

      <select
        value={appLockMinutes}
        onChange={e => setAppLockMinutes(e.target.value)}
        style={{
          width:'100%',
          padding:'12px',
          marginTop:'12px',
          borderRadius:'8px'
        }}
      >
        <option value="2">2 Menit</option>
        <option value="5">5 Menit</option>
        <option value="15">15 Menit</option>
      </select>

      <button
        type="button"
        className="primary wide"
        style={{marginTop:'18px'}}
        onClick={saveAppPin}
      >
        Aktifkan PIN
      </button>

      <button
        type="button"
        className="wide"
        style={{marginTop:'10px'}}
        onClick={() => setAppLockTimePicker(false)}
      >
        Kembali
      </button>
    </div>
  </div>
)}
      {appPinError && (
        <p style={{color:'#e87985',fontSize:'13px'}}>
          {appPinError}
        </p>
      )}

      <button
        type="button"
        className="primary wide"
        style={{marginTop:'18px'}}
onClick={() => {
  if (appPinSetup) {
    if (!/^\d{6}$/.test(appPinInput)) {
      setAppPinError('PIN harus terdiri dari 6 angka.');
      return;
    }

    if (appPinInput !== appPinConfirm) {
      setAppPinError('Konfirmasi PIN tidak cocok.');
      return;
    }

    setAppLockTimePicker(true);
    setAppPinError('');
  } else if (appPinDisable) {
    disableAppPin();
  } else {
    unlockFinancePro();
  }
}}
>
  {appPinSetup ? 'Pilih Waktu' : 'Buka Kunci'}
      </button>

{(appPinSetup || appPinDisable) && (
  <button
    type="button"
    className="wide"
    style={{marginTop:'10px'}}
    onClick={() => {
  setAppPinSetup(false);
  setAppPinDisable(false);
  setAppLockTimePicker(false);
  setAppPinInput('');
  setAppPinConfirm('');
  setAppPinError('');
}}
  >
    Batal
  </button>
)}
    </div>
  </div>
)}

</main>
</div>
}

function Stat({icon:Icon,label,value,color}) {
const [hidden, setHidden] = useState(
  () => localStorage.getItem('financepro-hide-' + label) === 'true'
);
  return (
    <div className="stat" style={{position:'relative'}}>
      <div className={'staticon '+color}>
        <Icon size={19}/>
      </div>

      <small>{label}</small>

      <strong>
        {hidden ? '••••••••' : value}
      </strong>

      <button
        type="button"
onClick={() => {
  const nextHidden = !hidden;
  setHidden(nextHidden);
  localStorage.setItem(
    'financepro-hide-' + label,
    String(nextHidden)
  );
}}
        title={hidden ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
        aria-label={hidden ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
        style={{
          position:'absolute',
          right:'12px',
          bottom:'10px',
          background:'transparent',
          border:'none',
          color:'var(--muted)',
          cursor:'pointer',
          padding:'5px',
          display:'flex',
          alignItems:'center'
        }}
      >
        {hidden ? (
          <svg width="19" height="19" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 3l18 18"/>
            <path d="M10.6 10.6a2 2 0 002.8 2.8"/>
            <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 7 9 7a16 16 0 01-3 3.5"/>
            <path d="M6.2 6.2C3.7 8 3 12 3 12s4 7 9 7a9 9 0 003-.5"/>
          </svg>
        ) : (
          <svg width="19" height="19" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        )}
      </button>
    </div>
  );
}
createRoot(document.getElementById('root')).render(<App/>);

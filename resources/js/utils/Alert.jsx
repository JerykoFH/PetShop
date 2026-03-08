import Swal from 'sweetalert2';

const Alert = {
    // 1. Error
    error: (message) => {
        Swal.fire({
            title: "Gagal!",
            text: message,
            icon: "error",
            confirmButtonColor: "#d33",
        });
    },

    // 2. Success (Checkout)
    success: (message, callback) => {
        Swal.fire({
            title: "Berhasil!",
            text: message,
            icon: "success",
            showConfirmButton: true,
            confirmButtonColor: "#66C275",
            confirmButtonText: "Lihat Pesanan",
            timer: 2000,
            timerProgressBar: true,
        }).then((result) => {
            if (result.isConfirmed || result.dismiss === Swal.DismissReason.timer) {
                if (callback) callback();
            }
        });
    },

    // 3. Confirm
    confirm: (title, text, onConfirm) => {
        Swal.fire({
            title: title,
            text: text,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#66C275",
            cancelButtonColor: "#d33",
            confirmButtonText: "Ya, Lanjutkan!",
            cancelButtonText: "Batal",
        }).then((result) => {
            if (result.isConfirmed) {
                onConfirm();
            }
        });
    },

    // --- 4. INI YANG KURANG (NOTIFIKASI POJOK KANAN) ---
    // Tambahkan ini biar 'Alert.notify' di Welcome.jsx jalan
    notify: (message) => {
        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "success",
            title: message,
            showConfirmButton: false,
            timer: 1100,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.onmouseenter = Swal.stopTimer;
                toast.onmouseleave = Swal.resumeTimer;
            }
        });
    }
};

export default Alert;
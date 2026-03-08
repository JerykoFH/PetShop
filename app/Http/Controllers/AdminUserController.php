<?php

namespace App\Http\Controllers;

use App\Models\ViewUserList;
use App\Models\Role;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

/**
 * ## Definisi Kelas ##
 * Mengelola data pengguna (user) di admin panel.
 */
class AdminUserController extends Controller
{
    /**
     * ## Definisi Method ##
     * index($request): Menampilkan daftar user dengan filter role dan bulan bergabung.
     * - search: Kata kunci pencarian nama/email user.
     * - roleId: Filter berdasarkan Role ID.
     * - joinMonth: Filter berdasarkan bulan bergabung.
     * - users: List user hasil filter.
     * - roles: Opsi role untuk dropdown filter.
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $roleId = $request->input('role_id');
        $joinMonth = $request->input('join_month'); // Format: YYYY-MM

        \Illuminate\Support\Facades\Log::info('User Filter Params:', [
            'search' => $search,
            'role_id' => $roleId,
            'join_month' => $joinMonth
        ]);

        $query = ViewUserList::query();

        // Join with roles table (optional, but view already has role info. 
        // We use view_user_list directly which already joins users and roles)

        // 1. Search (Name or Email)
        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('user_name', 'LIKE', "%{$search}%")
                    ->orWhere('email', 'LIKE', "%{$search}%");
            });
        }

        // 2. Filter by Role
        if (!empty($roleId)) {
            // [LOGIC BARU]: Jika filter "Admin Toko" (ID 3) dipilih,
            // Tampilkan SEMUA role KECUALI Customer (ID 4).
            // Jadi Owner (1), Kasir (2), Admin (3) akan muncul.
            if ($roleId == 3) {
                $query->where('role_id', '!=', 4);
            } else {
                // Untuk Customer (ID 4) atau role lain, tetap filter persis
                $query->where('role_id', $roleId);
            }
        }

        // 3. Filter/Sort by Join Month
        if (!empty($joinMonth)) {
            // $joinMonth format: "2026-01"
            $year = substr($joinMonth, 0, 4);
            $month = substr($joinMonth, 5, 2);

            $query->whereYear('created_at', $year)
                ->whereMonth('created_at', $month);
        }

        // Default Sorting: Newest Members First
        $query->orderBy('created_at', 'DESC');

        $users = $query->paginate(10)->withQueryString();

        // Get Roles for Dropdown (Only Admin and Customer)
        $roles = Role::where('role_name', 'LIKE', '%Admin%')
            ->orWhere('role_name', 'LIKE', '%Customer%')
            ->select('role_id', 'role_name')
            ->get();

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'roles' => $roles,
            'filters' => [
                'search' => $search,
                'role_id' => $roleId,
                'join_month' => $joinMonth
            ]
        ]);
    }
    /**
     * ## Definisi Method ##
     * store($request): Menyimpan data user baru.
     * - request: Data input (nama, email, password, role).
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,role_id',
            'phone_number' => 'nullable|string|max:20',
        ]);

        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role_id' => $request->role_id,
            'phone_number' => $request->phone_number,
            'status' => 'active',
            'email_verified_at' => now(), // Auto verify for admin created users
        ]);

        return redirect()->back()->with('success', 'User berhasil ditambahkan!');
    }

    /**
     * ## Definisi Method ##
     * update($request, $id): Mengupdate data user.
     * - request: Data input update.
     * - id: ID user yang akan diupdate.
     */
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $id . ',user_id',
            'role_id' => 'required|exists:roles,role_id',
            'phone_number' => 'nullable|string|max:20',
            'password' => 'nullable|string|min:8',
        ]);

        $user->name = $request->name;
        $user->email = $request->email;
        $user->role_id = $request->role_id;
        $user->phone_number = $request->phone_number;

        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
        }

        $user->save();

        return redirect()->back()->with('success', 'User berhasil diperbarui!');
    }

    /**
     * ## Definisi Method ##
     * destroy($id): Menghapus user.
     * - id: ID user yang akan dihapus.
     */
    public function destroy($id)
    {
        $user = User::findOrFail($id);

        // Prevent deleting self or specific restricted users if needed
        if ($user->user_id === auth()->id()) {
            return redirect()->back()->with('error', 'Anda tidak dapat menghapus akun sendiri!');
        }

        $user->delete();

        return redirect()->back()->with('success', 'User berhasil dihapus!');
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Support\Facades\File;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // ==========================================
        // 0. AUTOMATISASI GAMBAR
        // ==========================================
        
        // 1. Pastikan folder target ada
        $targetDir = storage_path('app/public/products');
        if (!File::exists($targetDir)) {
            File::makeDirectory($targetDir, 0755, true);
        }

        // 2. MAPPING FILE (PENTING!)
        // KIRI  = Nama file di folder 'public/seed_images' (Sesuai file Anda)
        // KANAN = Nama file yang akan disimpan di storage (Sesuai Database di bawah)
        // 2. MAPPING FILE (PENTING!)
        // KIRI  = Nama file di folder 'public/seed_images' (Sesuai file Anda)
        // KANAN = Nama file yang akan disimpan di storage (Sesuai Database di bawah)
        $filesToCopy = [
            'royal_canin.png'             => 'royal_canin.png',
            'Whiskas_Tuna_Pouch.jpg'      => 'whiskas.jpg',      // Diubah jadi whiskas.jpg agar match DB
            'tikus.jpg'                   => 'tikus.jpg',
            'Pedigree_Adult_Beef.jpg'     => 'pedigree.jpg',     // Diubah jadi pedigree.jpg
            'Catnip_Spray.jpg'            => 'catnip.jpg',       // Diubah jadi catnip.jpg
            'VitaminC_Hewan.jpg'          => 'vitaminc.jpg',     // Diubah jadi vitaminc.jpg
            'Tali_Anjing_Nylon.jpg'       => 'leash.jpg',        // Diubah jadi leash.jpg
            'Shampoo_Anti_Kutu_Hewan.jpg' => 'shampoo.jpg',      // Diubah jadi shampoo.jpg
            'kitten_persia.jpg'           => 'kitten_persia.jpg',
            'kandang.jpg'                 => 'kandang.jpg',
            'sisir.jpg'                   => 'sisir.jpg',
            'baju_kucing.jpg'             => 'baju_kucing.jpg',
        ];

        foreach ($filesToCopy as $sourceName => $destName) {
            $sourcePath = public_path("seed_images/{$sourceName}");
            $destPath = "{$targetDir}/{$destName}";

            if (File::exists($sourcePath)) {
                File::copy($sourcePath, $destPath);
            } else {
                // Opsional: Beri info jika file sumber tidak ketemu
                echo "Warning: File {$sourceName} tidak ditemukan di seed_images.\n";
            }
        }

        // ==========================================
        // 1. SEED CATEGORIES
        // ==========================================
        // ==========================================
        // 1. SEED CATEGORIES (7 KATEGORI)
        // ==========================================
        $categories = [
            ['category_id' => 'FOOD', 'category_name' => 'Makanan Hewan', 'description' => 'Makanan basah dan kering.', 'created_at' => $now, 'updated_at' => $now],
            ['category_id' => 'TOY', 'category_name' => 'Mainan Hewan', 'description' => 'Boneka, bola, dan garukan.', 'created_at' => $now, 'updated_at' => $now],
            ['category_id' => 'MEDS', 'category_name' => 'Vitamin & Obat', 'description' => 'Suplemen kesehatan hewan.', 'created_at' => $now, 'updated_at' => $now],
            ['category_id' => 'PETS', 'category_name' => 'Hewan Peliharaan', 'description' => 'Sahabat bulu siap adopsi.', 'created_at' => $now, 'updated_at' => $now],
            ['category_id' => 'ACC', 'category_name' => 'Aksesoris', 'description' => 'Kalung, baju, dan hiasan.', 'created_at' => $now, 'updated_at' => $now],
            ['category_id' => 'GROOM', 'category_name' => 'Grooming', 'description' => 'Shampoo, sisir, dan parfum.', 'created_at' => $now, 'updated_at' => $now],
            ['category_id' => 'CAGE', 'category_name' => 'Kandang & Tas', 'description' => 'Rumah dan carrier nyaman.', 'created_at' => $now, 'updated_at' => $now],
        ];
        DB::table('categories')->insert($categories);

        // ==========================================
        // 2. SEED PRODUCTS
        // ==========================================
        $products = [
        [
            'product_id' => 'PRD-001', 
            'stock_keeping_unit' => 'SKU-RC-KITTEN-2KG', 
            'name' => 'Royal Canin Kitten 2kg', 
            'description' => 'Royal Canin Kitten diformulasikan secara khusus untuk memenuhi kebutuhan nutrisi anak kucing pada fase pertumbuhan kedua, yaitu usia 4 hingga 12 bulan. Pada masa ini, sistem kekebalan tubuh anak kucing masih berkembang secara bertahap, sehingga makanan ini diperkaya dengan kompleks antioksidan yang dipatenkan, termasuk Vitamin E, untuk mendukung pertahanan alami tubuh mereka. 

    Kibble (butiran) makanan ini dirancang dengan ukuran dan tekstur yang pas untuk rahang kecil anak kucing, memudahkan proses mengunyah sekaligus menjaga kebersihan gigi. Selain itu, kandungan protein L.I.P. yang sangat mudah dicerna dan prebiotik (FOS) membantu menjaga kesehatan pencernaan dan keseimbangan flora usus, yang berkontribusi pada kualitas kotoran yang baik dan tidak berbau menyengat. Berikan nutrisi terbaik untuk pondasi kesehatan jangka panjang kucing kesayangan Anda.', 
            'price' => 250000.00, 
            'stock_qty' => 50, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-002', 
            'stock_keeping_unit' => 'SKU-WHISKAS-TUNA', 
            'name' => 'Whiskas Tuna Pouch 85g', 
            'description' => 'Manjakan kucing Anda dengan kelezatan Whiskas Tuna Pouch, makanan basah (wet food) yang terbuat dari potongan ikan tuna asli yang segar dan berkualitas tinggi. Makanan ini dimasak dengan metode "Slow Cooked" untuk menjaga kandungan nutrisi alami serta aroma lezat yang sangat disukai kucing, bahkan untuk kucing yang sedang sulit makan (picky eater). 

    Kandungan air yang tinggi dalam makanan basah ini sangat penting untuk membantu menjaga hidrasi tubuh kucing dan mendukung kesehatan saluran kemih mereka. Diperkaya dengan Omega 3 & 6 serta Zinc, produk ini efektif membuat kulit kucing lebih sehat dan bulu lebih berkilau. Kemasan sachet sekali makan menjamin kesegaran setiap kali disajikan, praktis, dan higienis. Cocok diberikan sebagai makanan utama atau topping pada makanan kering.', 
            'price' => 7500.00, 
            'stock_qty' => 200, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-003', 
            'stock_keeping_unit' => 'SKU-TOY-MOUSE', 
            'name' => 'Mainan Tikus Bermekanis', 
            'description' => 'Hilangkan rasa bosan hewan peliharaan Anda dengan Mainan Tikus Bermekanis ini. Dirancang khusus untuk menstimulasi insting berburu alami kucing (prey drive), mainan ini dapat bergerak maju secara otomatis setelah tuas pemutarnya ditarik (sistem wind-up), tanpa memerlukan baterai sehingga lebih hemat dan ramah lingkungan. 

    Gerakan tikus yang tidak terduga akan memancing kucing untuk mengejar, menerkam, dan berlarian, yang sangat baik sebagai sarana olahraga dalam ruangan untuk mencegah obesitas. Terbuat dari bahan rangka plastik yang kokoh namun dilapisi dengan kain berbulu lembut (plush) yang aman jika digigit atau dicakar. Ukurannya yang realistis membuat pengalaman bermain menjadi lebih seru. Sangat direkomendasikan untuk pemilik yang ingin membangun ikatan (bonding) lebih dekat dengan kucingnya melalui sesi bermain interaktif.', 
            'price' => 45000.00, 
            'stock_qty' => 15, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-004', 
            'stock_keeping_unit' => 'SKU-PEDIGREE-ADULT', 
            'name' => 'Pedigree Adult Beef 1.5kg', 
            'description' => 'Pedigree Adult Beef memberikan nutrisi lengkap dan seimbang yang dibutuhkan anjing dewasa untuk tetap aktif dan sehat. Dibuat dengan rasa daging sapi panggang yang lezat, formulanya mengandung protein berkualitas tinggi yang sangat penting untuk membangun dan mempertahankan otot yang kuat. 

    Selain itu, makanan ini dilengkapi dengan serat pangan dari sayuran pilihan untuk memastikan sistem pencernaan yang lancar. Salah satu keunggulan utamanya adalah bentuk kibble yang dirancang khusus untuk membantu membersihkan karang gigi dan menjaga kesehatan gusi saat anjing mengunyah. Kandungan asam lemak Omega 6 dan Zinc di dalamnya telah terbukti secara klinis dapat membuat bulu anjing tampak lebih bersinar dalam 6 minggu. Tanpa pewarna buatan, menjadikannya pilihan aman untuk konsumsi harian anjing kesayangan Anda.', 
            'price' => 180000.00, 
            'stock_qty' => 80, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-005', 
            'stock_keeping_unit' => 'SKU-CATNIP-SPRAY', 
            'name' => 'Catnip Spray 50ml', 
            'description' => 'Catnip Spray adalah solusi praktis untuk memberikan kebahagiaan instan bagi kucing Anda tanpa kekacauan serbuk daun kering. Terbuat dari ekstrak tanaman Nepeta cataria murni yang disuling dengan aman, semprotan ini mengandung minyak nepetalactone yang merangsang reseptor feromon kucing, memberikan efek relaksasi, kegembiraan, atau semangat bermain. 

    Produk ini sangat berguna sebagai alat bantu pelatihan (training aid); semprotkan pada tiang garukan (scratching post) agar kucing tidak mencakar sofa, atau pada tempat tidur baru agar mereka mau menempatinya. Juga efektif disemprotkan ke dalam keranjang (pet cargo) saat perjalanan ke dokter hewan untuk mengurangi stres. Formulanya 100% alami, tidak beracun, tidak menyebabkan ketergantungan, dan aman digunakan sesering mungkin untuk kucing segala usia di atas 6 bulan.', 
            'price' => 35000.00, 
            'stock_qty' => 40, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-006', 
            'stock_keeping_unit' => 'SKU-VIT-C-HEWAN', 
            'name' => 'Vitamin C Hewan Immune+', 
            'description' => 'Jaga daya tahan tubuh anabul Anda dengan Vitamin C Hewan Immune+. Suplemen ini diformulasikan khusus dengan tingkat keasaman (pH) yang aman bagi lambung anjing dan kucing, berbeda dengan vitamin manusia. Vitamin C berperan vital sebagai antioksidan kuat yang melawan radikal bebas, serta membantu pembentukan kolagen untuk kesehatan kulit, sendi, dan gusi. 

    Sangat disarankan untuk diberikan pada masa pancaroba, saat hewan mengalami stres (pindah rumah/perjalanan jauh), atau dalam masa pemulihan pasca sakit/operasi untuk mempercepat regenerasi sel. Tabletnya mudah dihancurkan dan dicampur ke dalam makanan basah, atau bisa diberikan langsung karena memiliki rasa yang disukai hewan. Investasi kesehatan yang murah namun sangat penting untuk memastikan hewan peliharaan Anda jarang sakit dan selalu aktif sepanjang hari.', 
            'price' => 55000.00, 
            'stock_qty' => 60, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-007', 
            'stock_keeping_unit' => 'SKU-DOG-LEASH', 
            'name' => 'Tali Anjing Nylon Premium', 
            'description' => 'Jadikan aktivitas jalan-jalan sore bersama anjing Anda lebih aman dan nyaman dengan Tali Anjing Nylon Premium ini. Terbuat dari material anyaman nylon serat padat berkualitas tinggi, tali ini memiliki daya tahan tarik yang luar biasa, tahan cuaca, dan tidak mudah putus meskipun ditarik oleh anjing yang energik. 

    Dilengkapi dengan pegangan (handle) berlapis busa empuk yang ergonomis, melindungi tangan Anda dari rasa sakit atau lecet saat anjing menarik tiba-tiba. Kait penguncinya (snap hook) terbuat dari besi chrome anti-karat yang dapat berputar 360 derajat, mencegah tali melilit dan memberikan kebebasan gerak namun tetap dalam kendali penuh. Tersedia dalam warna-warna cerah untuk meningkatkan visibilitas saat berjalan di malam hari. Wajib dimiliki oleh setiap pemilik anjing yang bertanggung jawab.', 
            'price' => 65000.00, 
            'stock_qty' => 30, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-008', 
            'stock_keeping_unit' => 'SKU-FLEA-SHAMPOO', 
            'name' => 'Shampoo Anti Kutu & Jamur', 
            'description' => 'Lindungi hewan peliharaan Anda dari siksaan rasa gatal dengan Shampoo Anti Kutu & Jamur formula veteriner ini. Shampoo ini bekerja ganda: membunuh kutu, caplak, dan tungau dewasa secara kontak, sekaligus menghambat pertumbuhan telur kutu agar tidak menetas kembali. Selain itu, kandungan antijamurnya efektif mengatasi masalah kulit seperti ringworm atau dermatitis ringan. 

    Meskipun ampuh membasmi parasit, formulanya tetap lembut di kulit hewan karena diperkaya dengan ekstrak Aloe Vera dan kondisioner alami. Hasilnya, bulu hewan tidak menjadi kering atau kasar setelah dimandikan, melainkan tetap lembut, mengembang, dan harum segar tahan lama. Aman digunakan untuk anjing dan kucing di atas usia 8 minggu. Gunakan secara rutin seminggu sekali untuk pencegahan maksimal agar rumah Anda bebas dari infestasi kutu.', 
            'price' => 42000.00, 
            'stock_qty' => 45, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-009', 
            'stock_keeping_unit' => 'SKU-KITTEN-PERSIA', 
            'name' => 'Kitten Persia Medium', 
            'description' => 'Adopsi kebahagiaan baru di rumah Anda dengan Kitten Persia Medium berusia 3 bulan ini. Kucing ini memiliki karakteristik wajah yang manis dengan hidung yang tidak terlalu pesek (medium nose), sehingga memiliki sistem pernapasan yang lebih baik dan perawatan mata yang lebih mudah dibandingkan jenis peaknose. Bulunya tumbuh lebat, halus seperti kapas, dan memiliki corak warna yang menawan. 

    Kitten ini dibesarkan dalam lingkungan rumah yang bersih dan penuh kasih sayang, sehingga memiliki temperamen yang sangat jinak, manja, dan ramah terhadap manusia maupun hewan lain. Kondisi kesehatan terjamin prima: sudah mendapatkan obat cacing rutin, bebas kutu/jamur, dan sudah terlatih buang air di kotak pasir (litter box trained). Sangat cocok bagi pemula yang ingin memelihara kucing ras dengan perawatan yang manageable.', 
            'price' => 1500000.00, 
            'stock_qty' => 2, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-010', 
            'stock_keeping_unit' => 'SKU-KANDANG-BESI', 
            'name' => 'Kandang Besi Lipat Size L', 
            'description' => 'Berikan rumah yang aman dan nyaman bagi hewan peliharaan Anda dengan Kandang Besi Lipat ukuran L (Large). Dengan dimensi yang luas (sekitar 75cm x 50cm x 55cm), kandang ini memberikan ruang gerak yang cukup untuk anjing ras medium, kucing dewasa, atau induk kucing dengan anak-anaknya. 

    Dibuat dari kawat besi tebal berkualitas tinggi yang dilapisi cat powder coating anti-karat, menjadikannya tahan lama dan aman dari keropos. Desainnya sangat praktis karena dapat dilipat (foldable) menjadi pipih dalam hitungan detik tanpa alat bantu, memudahkan penyimpanan atau saat dibawa bepergian (traveling). Dilengkapi dengan tatakan bawah dari bahan plastik tebal yang mudah ditarik keluar untuk dibersihkan/dicuci, serta dua pintu dengan sistem pengunci ganda untuk keamanan ekstra agar hewan tidak kabur.', 
            'price' => 350000.00, 
            'stock_qty' => 10, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-011', 
            'stock_keeping_unit' => 'SKU-SISIR-GROOM', 
            'name' => 'Sisir Grooming Kucing', 
            'description' => 'Cegah masalah gumpalan bulu (hairball) yang berbahaya pada pencernaan kucing dengan rutin menyisir mereka menggunakan Sisir Grooming Kucing ini. Alat ini didesain khusus dengan deretan gerigi stainless steel yang rapat namun ujungnya tumpul, sehingga efektif mengangkat bulu mati, kotoran, dan debu hingga ke lapisan undercoat tanpa melukai kulit sensitif hewan. 

    Rutin menyisir hewan tidak hanya membuat bulu tampak rapi dan berkilau, tetapi juga berfungsi sebagai pijatan yang melancarkan peredaran darah serta menstimulasi produksi minyak alami kulit. Pegangannya terbuat dari karet anti-slip yang nyaman digenggam berlama-lama. Alat ini wajib dimiliki untuk menjaga kebersihan rumah dari bulu yang beterbangan, sekaligus menjadi momen bonding yang menenangkan antara Anda dan hewan kesayangan setelah seharian beraktivitas.', 
            'price' => 25000.00, 
            'stock_qty' => 50, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
        [
            'product_id' => 'PRD-012', 
            'stock_keeping_unit' => 'SKU-BAJU-KUCING', 
            'name' => 'Baju Kucing Karakter Lucu', 
            'description' => 'Buat penampilan kucing atau anjing kecil Anda menjadi pusat perhatian dengan Baju Kucing Karakter Lucu ini. Tersedia dalam berbagai motif karakter menggemaskan (seperti superhero, buah-buahan, atau kartun) yang membuat sesi foto anabul Anda semakin instagramable. 

    Namun bukan hanya soal gaya, baju ini juga berfungsi melindungi tubuh hewan dari suhu dingin ruangan ber-AC atau angin malam, serta menjaga kebersihan bulu saat diajak bermain di luar ruangan. Terbuat dari bahan katun premium yang lembut, menyerap keringat, dan "breathable" (tidak panas), sehingga hewan tetap merasa nyaman dan leluasa bergerak seharian. Desain potongannya disesuaikan dengan anatomi hewan agar tidak mengganggu saat mereka buang air. Pilihan tepat untuk gaya, kenyamanan, dan perlindungan sekaligus.', 
            'price' => 30000.00, 
            'stock_qty' => 25, 
            'active' => true, 
            'created_at' => $now, 
            'updated_at' => $now
        ],
    ];
        DB::table('products')->insert($products);

        // ==========================================
        // 3. SEED PRODUCT_IMAGES
        // ==========================================
        // Nama image_url di sini sudah sesuai dengan target mapping di atas
        $images = [
            ['product_id' => 'PRD-001', 'image_url' => 'products/royal_canin.png', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-002', 'image_url' => 'products/whiskas.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-003', 'image_url' => 'products/tikus.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-004', 'image_url' => 'products/pedigree.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-005', 'image_url' => 'products/catnip.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-006', 'image_url' => 'products/vitaminc.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-007', 'image_url' => 'products/leash.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-008', 'image_url' => 'products/shampoo.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            // Images for new products (using uploaded images)
            ['product_id' => 'PRD-009', 'image_url' => 'products/kitten_persia.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-010', 'image_url' => 'products/kandang.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-011', 'image_url' => 'products/sisir.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
            ['product_id' => 'PRD-012', 'image_url' => 'products/baju_kucing.jpg', 'is_primary' => true, 'created_at' => $now, 'updated_at' => $now],
        ];
        DB::table('product_images')->insert($images);

        // ==========================================
        // 4. SEED PIVOT
        // ==========================================
        $pivotData = [
            ['product_id' => 'PRD-001', 'category_id' => 'FOOD'],
            ['product_id' => 'PRD-002', 'category_id' => 'FOOD'],
            ['product_id' => 'PRD-003', 'category_id' => 'TOY'],
            ['product_id' => 'PRD-004', 'category_id' => 'FOOD'],
            ['product_id' => 'PRD-005', 'category_id' => 'TOY'],
            ['product_id' => 'PRD-006', 'category_id' => 'MEDS'],
            ['product_id' => 'PRD-007', 'category_id' => 'ACC'],
            ['product_id' => 'PRD-008', 'category_id' => 'GROOM'],
            ['product_id' => 'PRD-009', 'category_id' => 'PETS'],
            ['product_id' => 'PRD-010', 'category_id' => 'CAGE'],
            ['product_id' => 'PRD-011', 'category_id' => 'GROOM'],
            ['product_id' => 'PRD-012', 'category_id' => 'ACC'],
        ];
        DB::table('product_categories')->insert($pivotData);
    }
}
CREATE TABLE IF NOT EXISTS public.school_settings (
    id INT PRIMARY KEY DEFAULT 1,
    name TEXT NOT NULL DEFAULT 'SMKS Cordova Tebo',
    npsn TEXT NOT NULL DEFAULT '70059323',
    address TEXT NOT NULL DEFAULT 'Jalan Rinjani, Desa Suka Maju, Kec. Rimbo Ulu, Kab. Tebo, Jambi',
    phone TEXT DEFAULT '+62 812-0000-0000',
    email TEXT DEFAULT 'info@smkscordovatebo.sch.id',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.school_settings (id, name, npsn, address, phone, email)
VALUES (
    1,
    'SMKS Cordova Tebo',
    '70059323',
    'Jalan Rinjani, Desa Suka Maju, Kec. Rimbo Ulu, Kab. Tebo, Provinsi Jambi',
    '+62 812-0000-0000',
    'info@smkscordovatebo.sch.id'
) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.majors (
    id BIGSERIAL PRIMARY KEY,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT DEFAULT '🎓',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.majors (code, name, description, icon) VALUES
('TKJ', 'Teknik Komputer & Jaringan', 'Mempelajari perakitan komputer, instalasi jaringan LAN/WAN, fiber optic, server, dan keamanan siber.', '💻'),
('RPL', 'Rekayasa Perangkat Lunak', 'Fokus pada pengembangan website, aplikasi mobile, basis data, dan UI/UX design modern.', '🚀'),
('AKL', 'Akuntansi & Keuangan Lembaga', 'Menguasai pembukuan, perpajakan, spreadsheet akuntansi, dan pengelolaan keuangan digital.', '📊');

CREATE TABLE IF NOT EXISTS public.news (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Pengumuman',
    content TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.news (title, category, content) VALUES
('Penerimaan Peserta Didik Baru (PPDB) Dibuka', 'PPDB', 'SMKS Cordova Tebo membuka pendaftaran siswa baru secara online. Calon siswa dapat mengisi formulir langsung melalui website ini.'),
('Penguatan Kompetensi Digital & Industri', 'Kegiatan', 'Siswa SMKS Cordova Tebo mengikuti pelatihan berbasis praktik industri untuk meningkatkan kesiapan kerja dan kewirausahaan.');

CREATE TABLE IF NOT EXISTS public.ppdb_applicants (
    id BIGSERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    nisn TEXT NOT NULL,
    origin_school TEXT NOT NULL,
    phone TEXT NOT NULL,
    major_id BIGINT REFERENCES public.majors(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.school_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.majors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ppdb_applicants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read settings" ON public.school_settings FOR SELECT USING (true);
CREATE POLICY "Public read majors" ON public.majors FOR SELECT USING (true);
CREATE POLICY "Public read news" ON public.news FOR SELECT USING (true);
CREATE POLICY "Public insert ppdb" ON public.ppdb_applicants FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin all settings" ON public.school_settings FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin all majors" ON public.majors FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin all news" ON public.news FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin all ppdb" ON public.ppdb_applicants FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

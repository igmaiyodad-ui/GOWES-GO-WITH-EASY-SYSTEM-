-- create database db_gowes;
CREATE DATABASE db_gowes;

-- 1. Tabel Superadmin
CREATE TABLE superadmin (
	id_superadmin SERIAL PRIMARY KEY,
	username VARCHAR(30) NOT NULL UNIQUE,
	password VARCHAR(255) NOT NULL
);

-- 2. Tabel Admin
CREATE TABLE admin (
	id_admin SERIAL PRIMARY KEY,
	id_superadmin INT NOT NULL,
	username VARCHAR(50) NOT NULL UNIQUE,
	password VARCHAR(255) NOT NULL,
	status_aktif VARCHAR(20) NOT NULL DEFAULT 'Aktif'
		CHECK (status_aktif IN ('Aktif', 'Nonaktif')),

	FOREIGN KEY (id_superadmin) REFERENCES superadmin(id_superadmin)
);

-- 3. Tabel Shelter
CREATE TABLE shelter (
	id_shelter SERIAL PRIMARY KEY,
	nama_shelter VARCHAR(50) NOT NULL,
	lokasi VARCHAR(100) NOT NULL
);

-- 4. Tabel Petugas
CREATE TABLE petugas (
	id_petugas SERIAL PRIMARY KEY,
	id_superadmin INT NOT NULL,
	id_shelter INT NOT NULL,
	username VARCHAR(30) NOT NULL UNIQUE,
	password VARCHAR(255) NOT NULL,
	status_aktif VARCHAR(20) NOT NULL DEFAULT 'Aktif'
		CHECK (status_aktif IN ('Aktif', 'Nonaktif')),

	FOREIGN KEY (id_superadmin) REFERENCES superadmin(id_superadmin),
	FOREIGN KEY (id_shelter) REFERENCES shelter(id_shelter)
);

-- 5. Tabel Sepeda
CREATE TABLE sepeda (
	id_sepeda SERIAL PRIMARY KEY,
	id_shelter INT NOT NULL,
	id_admin INT NOT NULL,
	kode_qr VARCHAR(100) NOT NULL UNIQUE,
	status_ketersediaan VARCHAR(20) NOT NULL DEFAULT 'Tersedia'
		CHECK (status_ketersediaan IN ('Tersedia', 'Dipinjam', 'Perawatan')),,

	FOREIGN KEY (id_shelter) REFERENCES shelter(id_shelter),
	FOREIGN KEY (id_admin) REFERENCES admin(id_admin)
);

-- 6. Tabel Peminjam
CREATE TABLE peminjam (
	id_peminjam SERIAL PRIMARY KEY,
	id_superadmin INT,
	id_admin INT,
	no_identitas VARCHAR(20) NOT NULL UNIQUE,
	nama VARCHAR(50) NOT NULL,
	password VARCHAR(255) NOT NULL,
	no_telp VARCHAR(15) NOT NULL UNIQUE,
	jurusan VARCHAR(50) NOT NULL
		CHECK (jurusan IN ('Teknologi Informasi', 'Teknik Elektro', 'Teknik Mesin',
	                   'Teknik Sipil', 'Akuntansi', 'Administrasi Niaga', 'Teknik Kimia')),
	status_aktif VARCHAR(20) NOT NULL DEFAULT 'Aktif'
		CHECK (status_aktif IN ('Aktif', 'Nonaktif')),

	FOREIGN KEY(id_superadmin) REFERENCES superadmin(id_superadmin),
	FOREIGN KEY(id_admin) REFERENCES admin(id_admin)
);

-- 7. Tabel Peminjaman 
CREATE TABLE peminjaman (
	id_peminjaman SERIAL PRIMARY KEY,
	id_peminjam INT NOT NULL,
	id_shelter INT NOT NULL,
	id_sepeda INT NOT NULL,
	id_petugas INT,
	waktu_mulai TIMESTAMP NOT NULL,
	durasi_pinjam INT NOT NULL,
	waktu_kembali TIMESTAMP,
	batas_kembali TIMESTAMP NOT NULL,
	status_keterlambatan VARCHAR(20) NOT NULL DEFAULT 'Tepat Waktu'
		CHECK (status_keterlambatan IN ('Tepat Waktu', 'Terlambat')),
	status_peminjaman VARCHAR(20) NOT NULL DEFAULT 'Menunggu',

	FOREIGN KEY (id_peminjam) REFERENCES peminjam(id_peminjam),
	FOREIGN KEY (id_shelter) REFERENCES shelter(id_shelter),
	FOREIGN KEY (id_sepeda) REFERENCES sepeda(id_sepeda),
	FOREIGN KEY (id_petugas) REFERENCES petugas(id_petugas)
);

-- 8. Tabel Laporan Kondisi
CREATE TABLE laporan_kondisi (
	id_laporankondisi SERIAL PRIMARY KEY,
	id_peminjaman INT UNIQUE NOT NULL,
	nilai_ban INT NOT NULL CHECK (nilai_ban BETWEEN 1 AND 5),
	nilai_rem INT NOT NULL CHECK (nilai_rem BETWEEN 1 AND 5),
	nilai_rantai INT NOT NULL CHECK (nilai_rantai BETWEEN 1 AND 5),
	nilai_rangka_bodi INT NOT NULL CHECK (nilai_rangka_bodi BETWEEN 1 AND 5),
	keterangan VARCHAR(255),
	tgl_lapor DATE NOT NULL,

	FOREIGN KEY (id_peminjaman) REFERENCES peminjaman(id_peminjaman)
);

-- 9. Tabel Sanksi
CREATE TABLE sanksi (
	id_sanksi SERIAL PRIMARY KEY,
	id_peminjam INT NOT NULL,
	jenis_tanggungan VARCHAR(50) NOT NULL,
	tgl_mulai DATE NOT NULL,
	tgl_selesai DATE,

	FOREIGN KEY (id_peminjam) REFERENCES peminjam(id_peminjam)
);

--trigger untuk pilih durasi
CREATE OR REPLACE FUNCTION hitung_batas_kembali()
RETURNS TRIGGER AS $$
BEGIN
    NEW.batas_kembali := NEW.waktu_mulai + (NEW.durasi_pinjam * INTERVAL '1 hour');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_batas_kembali
BEFORE INSERT ON peminjaman
FOR EACH ROW
EXECUTE FUNCTION hitung_batas_kembali();

-- trigger status keterlambatan
CREATE OR REPLACE FUNCTION update_status_keterlambatan()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.waktu_kembali IS NOT NULL THEN
        IF NEW.waktu_kembali > NEW.batas_kembali THEN
            NEW.status_keterlambatan := 'Terlambat';
        ELSE
            NEW.status_keterlambatan := 'Tepat Waktu';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_status_keterlambatan
BEFORE UPDATE ON peminjaman
FOR EACH ROW
EXECUTE FUNCTION update_status_keterlambatan();
-- trigger kode sepeda (GB-01, GB-02, dst)
CREATE OR REPLACE FUNCTION buat_kode_sepeda()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.id_sepeda < 10 THEN
        NEW.kode_qr := 'GB-0' || NEW.id_sepeda;
    ELSE
        NEW.kode_qr := 'GB-' || NEW.id_sepeda;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_kode_sepeda
BEFORE INSERT ON sepeda
FOR EACH ROW
EXECUTE FUNCTION buat_kode_sepeda();

-- function untuk membuat password hash
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION hash_password()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.password NOT LIKE '$2%' THEN
        NEW.password := crypt(NEW.password, gen_salt('bf'));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_hash_superadmin BEFORE INSERT OR UPDATE OF password ON superadmin
FOR EACH ROW EXECUTE FUNCTION hash_password();

CREATE TRIGGER trg_hash_admin BEFORE INSERT OR UPDATE OF password ON admin
FOR EACH ROW EXECUTE FUNCTION hash_password();

CREATE TRIGGER trg_hash_petugas BEFORE INSERT OR UPDATE OF password ON petugas
FOR EACH ROW EXECUTE FUNCTION hash_password();

CREATE TRIGGER trg_hash_peminjam BEFORE INSERT OR UPDATE OF password ON peminjam
FOR EACH ROW EXECUTE FUNCTION hash_password();

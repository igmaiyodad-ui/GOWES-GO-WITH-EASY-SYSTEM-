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
	FOREIGN KEY (id_superadmin) REFERENCES superadmin(id_superadmin)
);

-- 3. Tabel Shelter
CREATE TABLE shelter (
	id_shelter SERIAL PRIMARY KEY,
	id_superadmin INT NOT NULL,
	nama_shelter VARCHAR(50) NOT NULL,
	lokasi VARCHAR(100) NOT NULL,
	FOREIGN KEY (id_superadmin) REFERENCES superadmin(id_superadmin)
);

-- 4. Tabel Petugas
CREATE TABLE petugas (
	id_petugas SERIAL PRIMARY KEY,
	id_superadmin INT NOT NULL,
	id_shelter INT NOT NULL,
	username VARCHAR(30) NOT NULL UNIQUE,
	password VARCHAR(255) NOT NULL,
	FOREIGN KEY (id_superadmin) REFERENCES superadmin(id_superadmin),
	FOREIGN KEY (id_shelter) REFERENCES shelter(id_shelter)
);

-- 5. Tabel Sepeda
CREATE TABLE sepeda (
	id_sepeda SERIAL PRIMARY KEY,
	id_shelter INT NOT NULL,
	id_admin INT NOT NULL,
	kode_qr VARCHAR(100) NOT NULL UNIQUE,
	status_ketersediaan VARCHAR(20) NOT NULL DEFAULT 'Tersedia',
	FOREIGN KEY (id_shelter) REFERENCES shelter(id_shelter),
	FOREIGN KEY (id_admin) REFERENCES admin(id_admin)
);

-- 6. Tabel Peminjam
CREATE TABLE peminjam (
	id_peminjam SERIAL PRIMARY KEY,
	no_identitas VARCHAR(20) NOT NULL UNIQUE,
	nama VARCHAR(50) NOT NULL,
	password VARCHAR(255) NOT NULL,
	no_telp VARCHAR(15) NOT NULL UNIQUE,
	jurusan VARCHAR(50) NOT NULL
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
	status_keterlambatan VARCHAR(20) NOT NULL DEFAULT 'Tepat Waktu',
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
	nilai_ban INT NOT NULL,
	nilai_rem INT NOT NULL,
	nilai_rantai INT NOT NULL,
	nilai_rangka_bodi INT NOT NULL,
	keterangan VARCHAR(255),
	tgl_lapor DATE NOT NULL,
	FOREIGN KEY (id_peminjaman) REFERENCES peminjaman(id_peminjaman)
);

-- 9. Tabel Sanksi
CREATE TABLE sanksi (
	id_sanksi SERIAL PRIMARY KEY,
	id_peminjam INT NOT NULL,
	id_admin INT NOT NULL,
	jenis_tanggungan VARCHAR(50) NOT NULL,
	tgl_mulai DATE NOT NULL,
	tgl_selesai DATE NOT NULL,
	FOREIGN KEY (id_peminjam) REFERENCES peminjam(id_peminjam),
	FOREIGN KEY (id_admin) REFERENCES admin(id_admin)
);

--trigger untuk pilih durasi (jalanin di database)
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

INSERT INTO peminjaman (id_sepeda, id_peminjam, waktu_mulai, durasi_pinjam)
VALUES ($1, $2, $3, $4)
RETURNING id_peminjaman, batas_kembali;

-- trigger status keterlambatan (run abis tabel peminjaman)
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

-- DML 
-- (DATA DUMMY)
-- superadmin
insert into superadmin(username, password) values 
('superadmin', 'gowesjaya');

-- admin
insert into admin(id_superadmin, username, password) values 
(1, 'admin', 'admingowes1');

-- shelter
insert into shelter(id_superadmin, nama_shelter, lokasi) values
(1, 'Shelter 1', 'Pos Satpam Gedung Direktorat AA'),
(1, 'Shelter 2', 'Pos Satpam Gedung Teknik Sipil');
-- petugas 
insert into petugas(id_superadmin, id_shelter, username, password) values
(1, 1, 'petugas_shelter1', 'shelter1'),
(1, 2, 'petugas_shelter2', 'shelter2');
-- peminjam
insert into peminjam (no_identitas, nama, password, no_telp, jurusan) values
('254107060087', 'Callista Dinar Kushermyla', '254107060087', '081357581800'),
('254107060150', 'Farrel Raissa Ermanto', '254107060150', '082334206401'),
('254107060077', 'Luthfiyanna Nuha Syahada', '254107060077', '089681882272'),
('254107060099', 'Muhammad Fakhri Al Fawwaz', '254107060099'),
('254107060003', 'Reffi Dwino Igmaiyoda', '254107060003');

insert into peminjam (no_identitas, nama, password) values 
('254107060166', 'Ahwa Maulana Putra', '254107060166'),
('254107060089', 'Aisya Noor Fardani', '254107060089'),
('244107060115', 'Akhmad Hasan Kurniawan', '254107060115'),
('254107060032', 'Ananda Friska', '254107060032'),
('254107060062', 'Budi Septian Caraka', '254107060062'),
('254107060019', 'Ezzy Juliansyah Dwihersan', '254107060019'),
('254107060001', 'Farrelyan Hilmy Araya', '254107060001'),
('254107060174', 'Gilang Pamungkas Jati', '254107060174'),
('254107060081', 'Jesyca Alice Sutanto', '254107060081'),
('254107060104', 'Kareza Maulaa Iskhak', '254107060104'),
('254107060024', 'Marcello Artasda', '254107060024'),
('254107060009', 'Muhammad Zasky Aryo Mahadani', '254107060009'),
('254107060010', 'Nabila Pebri Mahrani', '254107060010'),
('254107060153', 'Naila Putri Alifia', '254107060153'),
('254107060048', 'Nashyra Afaf Fayyaza', '254107060048'),
('254107060132', 'Nedy Nugroho Mulyadi', '254107060132'),
('254107060145', 'Pinkan Nanda Arifin', '254107060145'),
('254107060123', 'Praditya Rasya Pramana', '254107060123'),
('254107060091', 'Rahmansyah Aziz Pratama', '254107060091'),
('254107060034', 'Tantri Novia Khasanah', '254107060034');

-- sepeda
INSERT INTO sepeda (id_shelter, id_admin, status_ketersediaan) VALUES
(1, 1, 'Tersedia'),
(1, 1, 'Tersedia'),
(1, 1, 'Tersedia'),
(1, 1, 'Tersedia'),
(1, 1, 'Tersedia'),
(1, 1, 'Tersedia'),
(1, 1, 'Tersedia'),
(1, 1, 'Perawatan'),
(2, 1, 'Tersedia'),
(2, 1, 'Tersedia'),
(2, 1, 'Tersedia'),
(2, 1, 'Tersedia'),
(2, 1, 'Tersedia'),
(2, 1, 'Tersedia');
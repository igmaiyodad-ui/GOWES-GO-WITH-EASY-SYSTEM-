-- DML 
-- (DATA DUMMY)
-- superadmin
insert into superadmin(username, password) values 
('SP01', 'gowesjaya');

-- admin
insert into admin(id_superadmin, username, password) values 
(1, 'ADM01', 'admingowes1');

-- shelter
insert into shelter(id_superadmin, nama_shelter, lokasi) values
(1, 'Shelter 1', 'Pos Satpam Gedung Direktorat AA'),
(1, 'Shelter 2', 'Pos Satpam Gedung Teknik Sipil');
-- petugas 
insert into petugas(id_superadmin, id_shelter, username, password) values
(1, 1, 'PTG01', 'shelter1'),
(1, 2, 'PTG02', 'shelter2');
-- peminjam
insert into peminjam (no_identitas, nama, password, no_telp, jurusan) values
('254107060087', 'Callista Dinar Kushermyla', '254107060087', '081357581800', 'Teknologi Informasi'),
('254107060150', 'Farrel Raissa Ermanto', '254107060150', '082334206401', 'Teknologi Informasi'),
('254107060077', 'Luthfiyanna Nuha Syahada', '254107060077', '089681882272', 'Teknologi Informasi'),
('254107060099', 'Muhammad Fakhri Al Fawwaz', '254107060099', '085238788551','Teknologi Informasi'),
('254107060003', 'Reffi Dwino Igmaiyoda', '254107060003', '087723278078', 'Teknologi Informasi');

insert into peminjam (no_identitas, nama, password, no_telp, jurusan) values 
('254107060166', 'Ahwa Maulana Putra', '254107060166', '083144391940', 'Teknologi Informasi'),
('254107060089', 'Aisya Noor Fardani', '254107060089','08165442005', 'Teknologi Informasi'),
('244107060115', 'Akhmad Hasan Kurniawan', '254107060115', '081959041035', 'Teknologi Informasi'),
('254107060032', 'Ananda Friska', '254107060032', '089699687772', 'Teknologi Informasi'),
('254107060062', 'Budi Septian Caraka', '254107060062', '085746964335', 'Teknologi Informasi'),
('254107060019', 'Ezzy Juliansyah Dwihersan', '254107060019', '089602691181', 'Teknologi Informasi'),
('254107060001', 'Farrelyan Hilmy Araya', '254107060001', '081214765570', 'Teknologi Informasi'),
('254107060174', 'Gilang Pamungkas Jati', '254107060174', '089601710914', 'Teknologi Informasi'),
('254107060081', 'Jesyca Alice Sutanto', '254107060081', '082338371702','Teknologi Informasi'),
('254107060104', 'Kareza Maulaa Iskhak', '254107060104', '081529397451', 'Teknologi Informasi'),
('254107060024', 'Marcello Artasda', '254107060024', '0895622265894', 'Teknologi Informasi'),
('254107060009', 'Muhammad Zasky Aryo Mahadani', '254107060009', '083834372283', 'Teknologi Informasi'),
('254107060010', 'Nabila Pebri Mahrani', '254107060010', '08134462267', 'Teknologi Informasi'),
('254107060153', 'Naila Putri Alifia', '254107060153', '081554803558', 'Teknologi Informasi'),
('254107060048', 'Nashyra Afaf Fayyaza', '254107060048', '081232835095', 'Teknologi Informasi'),
('254107060132', 'Nedy Nugroho Mulyadi', '254107060132', '082245401024', 'Teknologi Informasi'),
('254107060145', 'Pinkan Nanda Arifin', '254107060145', '082139024179', 'Teknologi Informasi'),
('254107060123', 'Praditya Rasya Pramana', '254107060123','082229316644', 'Teknologi Informasi'),
('254107060091', 'Rahmansyah Aziz Pratama', '254107060091', '082338765521', 'Teknologi Informasi'),
('254107060034', 'Tantri Novia Khasanah', '254107060034', '085280421125', 'Teknologi Informasi');

UPDATE peminjam set id_superadmin = 1;

-- sepeda
INSERT INTO sepeda (id_shelter, id_admin, kode_qr, status_ketersediaan) VALUES
(1, 1, 'GB-01', 'Tersedia'),
(1, 1, 'GB-02', 'Tersedia'),
(1, 1, 'GB-03', 'Tersedia'),
(1, 1, 'GB-04', 'Tersedia'),
(1, 1, 'GB-05', 'Tersedia'),
(1, 1, 'GB-06', 'Tersedia'),
(1, 1, 'GB-07', 'Tersedia'),
(1, 1, 'GB-08', 'Perawatan'),
(2, 1, 'GB-09', 'Tersedia'),
(2, 1, 'GB-10', 'Tersedia'),
(2, 1, 'GB-11', 'Tersedia'),
(2, 1, 'GB-12', 'Tersedia'),
(2, 1, 'GB-13', 'Tersedia'),
(2, 1, 'GB-14', 'Tersedia');
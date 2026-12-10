# Requirements Document

## Introduction

Aplikasi ini adalah aplikasi frontend todolist sederhana untuk satu pengguna. Aplikasi dibangun dengan React + Vite + TypeScript. Data todo tersimpan di browser menggunakan localStorage sehingga tetap ada setelah halaman dimuat ulang. Fitur utama: tambah, edit, hapus, tandai selesai, dan filter daftar (semua/aktif/selesai).

## Glossary

- **Todo Item**: Satu tugas dalam daftar, terdiri dari teks dan status selesai/belum.
- **Todo List**: Kumpulan seluruh Todo Item milik pengguna.
- **Filter**: Mode tampilan daftar: "semua" (all), "aktif" (active, belum selesai), atau "selesai" (completed).
- **LocalStorage**: Penyimpanan browser tempat Todo List disimpan secara persisten.
- **User**: Satu-satunya pengguna aplikasi, tanpa login.

## Requirements

### Requirement 1: Menambah Todo

**User Story:** Sebagai User, saya ingin menambahkan Todo Item baru agar saya bisa mencatat tugas yang harus dikerjakan.

#### Acceptance Criteria

- WHEN User memasukkan teks pada input dan menekan tombol tambah (atau Enter), THE SYSTEM SHALL menambahkan Todo Item baru dengan teks tersebut dan status belum selesai ke Todo List.
- IF User menekan tombol tambah dengan teks kosong atau hanya spasi, THEN THE SYSTEM SHALL menolak penambahan dan menampilkan pesan validasi.

### Requirement 2: Menampilkan Todo

**User Story:** Sebagai User, saya ingin melihat daftar seluruh Todo Item agar saya tahu apa yang harus dikerjakan.

#### Acceptance Criteria

- THE SYSTEM SHALL menampilkan setiap Todo Item dengan teksnya dan indikator status selesai/belum selesai.
- WHILE Todo List kosong, THE SYSTEM SHALL menampilkan pesan bahwa belum ada todo.

### Requirement 3: Mengedit Todo

**User Story:** Sebagai User, saya ingin mengubah teks Todo Item agar bisa memperbaiki kesalahan penulisan.

#### Acceptance Criteria

- WHEN User memilih mode edit pada sebuah Todo Item dan menyimpan teks baru, THE SYSTEM SHALL memperbarui teks Todo Item tersebut.
- IF User menyimpan edit dengan teks kosong atau hanya spasi, THEN THE SYSTEM SHALL membatalkan perubahan dan mempertahankan teks sebelumnya.

### Requirement 4: Menandai Selesai

**User Story:** Sebagai User, saya ingin menandai Todo Item sebagai selesai agar saya bisa membedakan tugas yang sudah dan belum dikerjakan.

#### Acceptance Criteria

- WHEN User mengaktifkan kontrol status pada sebuah Todo Item, THE SYSTEM SHALL mengubah status item tersebut antara selesai dan belum selesai.

### Requirement 5: Menghapus Todo

**User Story:** Sebagai User, saya ingin menghapus Todo Item agar daftar hanya berisi tugas yang relevan.

#### Acceptance Criteria

- WHEN User menekan tombol hapus pada sebuah Todo Item, THE SYSTEM SHALL menghapus item tersebut dari Todo List.

### Requirement 6: Filter

**User Story:** Sebagai User, saya ingin memfilter Todo List agar bisa fokus pada tugas tertentu.

#### Acceptance Criteria

- WHEN User memilih filter "semua", THE SYSTEM SHALL menampilkan seluruh Todo Item.
- WHEN User memilih filter "aktif", THE SYSTEM SHALL menampilkan hanya Todo Item yang belum selesai.
- WHEN User memilih filter "selesai", THE SYSTEM SHALL menampilkan hanya Todo Item yang sudah selesai.
- WHILE sebuah filter aktif, THE SYSTEM SHALL menandai filter aktif tersebut pada antarmuka.

### Requirement 7: Penyimpanan Persisten

**User Story:** Sebagai User, saya ingin Todo List saya tersimpan agar tidak hilang saat halaman dimuat ulang atau browser ditutup.

#### Acceptance Criteria

- WHEN Todo List berubah, THE SYSTEM SHALL menyimpan seluruh Todo List ke LocalStorage.
- WHEN halaman dimuat dan LocalStorage berisi data valid, THE SYSTEM SHALL memuat Todo List dari LocalStorage.
- IF data di LocalStorage rusak atau tidak valid, THEN THE SYSTEM SHALL memulai dengan Todo List kosong tanpa membuat aplikasi error.

### Requirement 8: Antarmuka

**User Story:** Sebagai User, saya ingin antarmuka yang responsif agar nyaman dipakai di berbagai ukuran layar.

#### Acceptance Criteria

- THE SYSTEM SHALL menampilkan antarmuka yang dapat digunakan pada layar desktop maupun mobile.

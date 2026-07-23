# Seed content source audit, 2026-07-23

This file is the source audit for the first three procedures seeded into the
site: `renew-pasport`, `tukar-alamat-mykad` and `semak-bayar-saman`. For every
factual claim in those procedures it records which government page, PDF or
portal the claim was read from, which values could not be sourced and were
therefore left out, and the cases where two government sources disagreed with
each other along with how the content models that disagreement.

Update this file whenever a procedure listed here is re-verified. If a claim
changes, its row should change with it, and the row's source should point at
whatever was actually read on the date of the re-check. If a new contradiction
or a new gap turns up during a re-check, add it rather than leaving the file
to describe only the original 2026-07-23 pass.

## Sourcing note for `tukar-alamat-mykad`

`www.jpn.gov.my` could not be reached from the network this audit was done
on. Its content was instead read from Internet Archive captures of JPN's own
pages:

- `https://web.archive.org/web/20260417034351/https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-tukar-alamat`, captured 17 April 2026
- `https://web.archive.org/web/20260417024136/https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-ganti`, captured 17 April 2026
- `https://web.archive.org/web/20260623064916/https://www.jpn.gov.my/my/soalan-lazim/soalan-lazim-kad-pengenalan`, captured 23 June 2026

These are byte captures of the government pages, not a third party's rewrite
of them, and the content files cite the live JPN URLs. The claim table below
notes, per source row, whether it was read live or from one of these
captures.

`rilek.pdrm.gov.my` was also unreachable and has no Internet Archive capture.
It was not used for `semak-bayar-saman`. PDRM content there came instead from
`mybayar.rmp.gov.my`, which was reachable and fetched live.

---

## 1. `renew-pasport`

Agency: Jabatan Imigresen Malaysia. Category: identiti.

### Claim table

| Claim as written | Source |
| --- | --- |
| Variant `kaunter-malaysia` fee RM200 for 5 years or RM350 for 10 years, ages 18 to 59 | IMI PMA, "Kadar Bayaran" table row 1: "Pemohon yang berumur 18 tahun dan ke atas hingga 59 tahun \| RM200 \| RM350" |
| Variant `kaunter-malaysia` duration 1 hour after payment | IMI charter, Bahagian Pasport dan Dokumen Perjalanan: "Pasport Malaysia Antarabangsa (PMA) \| 1 jam (selepas bayaran)" |
| Variant `online-malaysia` fee RM200 for ages 13 to 59, RM100 for 60 and above | MOP T&C clause 5: "a. Pemohon yang berumur 13 hingga 59 tahun - RM 200 b. Pemohon yang berumur 60 tahun dan ke atas - RM 100" |
| Variant `online-malaysia` duration 1 working day | IMI charter: "Permohonan Pembaharuan Pasport Malaysia secara dalam talian \| 1 hari bekerja" |
| Variant `luar-negara` fee RM200 for 13 to 59, RM100 for under 13 and 60 and above, cash in SGD | SG procedure PDF section 6: "Adult (Above 13-59 years old) RM 200.00\*, Children (Below 13 years old) RM 100.00\*, Senior Citizen (Above 60 years old) RM 100.00\*", with "\*Passport fees are payable in Singapore Dollars (SGD), in cash, subject to prevailing exchange rates" |
| Variant `luar-negara` duration, counter collection next working day; MyOnline Passport from Singapore 4 weeks | SG procedure PDF section 4: "COUNTER SUBMISSION (WALK-IN) The next working day Monday to Friday at 2.30 p.m. - 4.00 p.m." and "MyOnline Passport application processing time will take 4 weeks" |
| Variant `kanak-kanak` fee RM100 under 12, RM200 under 18, both 5 year | IMI PMA fee table rows 2 and 3: "Pemohon yang berumur di bawah 18 tahun \| RM200 \| Tidak layak" and "Pemohon yang berumur di bawah 12 tahun \| RM100 \| Tidak layak" |
| Eligibility, Malaysian citizens, apply at any Immigration office in Malaysia or a Malaysian mission abroad | IMI PMA: "KELAYAKAN Warganegara Malaysia" and "TEMPAT MEMOHON Semua Pejabat Imigresen di Malaysia dan di Pejabat Perwakilan Malaysia luar negara" |
| Online applicant must be 13 or above | MOP T&C clause 1: "Pemohon hendaklah berumur 13 tahun dan ke atas" |
| Current passport must be held, not lost, not damaged, not written on, not water damaged, not burnt | MOP T&C clauses 9 and 10 |
| OKU, children 13 and under, undergraduate students going abroad, haj pilgrims cannot apply online | MOP T&C clause 6 (a) to (d) |
| Malaysians abroad without legal status or a long term visa or pass cannot renew online | MOP T&C clause 11 |
| Singapore online renewal only for 13 and above, passport expiring in under 12 months or already expired | SG procedure PDF section 3, ONLINE SUBMISSION eligibility (a), (b), (c) |
| Singapore counter route for passports with more than 12 months validity, children under 13, registered OKU | SG procedure PDF section 3, COUNTER SUBMISSION eligibility (a), (b), (c) |
| Document, MyKad or KPPK 09 | IMI PMA Kategori A: "a) MyKad/ Dokumen Pengenalan Sementara (KPPK 09)" |
| Document, previous passport | IMI PMA Kategori A: "b) Kemukakan pasport terdahulu (Pembaharuan)" |
| Document, applicant birth certificate for under 18 | IMI PMA Kategori B: "b) Sijil Kelahiran pemohon" |
| Document, MyKad of parent or legal guardian for under 18, parent must attend | IMI PMA Kategori B: "d) MyKad ibu/ bapa/ penjaga yang sah (ibu atau bapa hendaklah hadir sama)" |
| Document, home country passport of non-citizen parent or guardian | IMI PMA Kategori B: "e) Pasport negara asal bagi ibu/ bapa/ penjaga yang sah (bukan Warganegara Malaysia)" |
| Document, printed MyOnline Passport receipt for collection | MOP guide PDF page 5: "PEMOHON MESTI HADIR BERSAMA KAD PENGENALAN ASAL/ SURAT BERANAK ASAL, PASPORT ASAL, DAN RESIT BAYARAN"; MOP T&C clause 7 |
| Document, printed STO appointment slip or appointment email, Singapore | SG procedure PDF section 5: "Printed Email Appointment or Online STO Appointment Slip" |
| Document, one photocopy of MyKad, Singapore counter | SG procedure PDF section 5: "ORIGINAL + 1 PHOTOCOPY DOCUMENTS BELOW: Malaysia MyKad" |
| Document, Singapore IC, Pass, Work Pass or IPA letter from ICA or MOM, original plus one copy | SG procedure PDF section 5: "IC/Pass/Work Pass/In-Principle Approval Letter (IPA) issued by ICA or MOM Singapore" |
| Document, child birth certificate copy and copy of both parents MyKad or passport, Singapore | SG procedure PDF section 5, Child row: "Child's Malaysia or Foreign Birth Certificate", "Both parent's MyKad or Passport for Non-Malaysia citizen parent" |
| Step, photo taken at counter with Facial Live Capture, no hat, no glasses, no contact lenses, forehead uncovered | IMI PMA "Spesifikasi Gambar": "Gambar akan diambil di bahagian pasport menggunakan alat Facial Live Capture", "Tidak memakai topi / rambut tidak melindungi wajah dan tidak menutupi dahi", "Pemakaian lensa mata dan cermin mata tidak dibenarkan semasa mengambil gambar" |
| Step, online payment by debit card, credit card or FPX | MOP T&C: "Bayaran hendaklah dilakukan secara dalam talian menggunakan Kad Debit / Kad Kredit / Perbankan Internet (FPX)" |
| Step, decision email from noreplyto@imi.gov.my, check SPAM and JUNK, status under Pertanyaan Status Permohonan | MOP guide PDF page 4 |
| Step, status PASPORT BOLEH DIPUNGUT, collect with MyKad, current passport and printed receipt | MOP guide PDF pages 4 and 5; MOP T&C clause 7 |
| Step, STO appointment at least three days ahead, one appointment per applicant, free | STO disclaimer clauses 2, 8, and the SG procedure PDF note "Please apply one appointment date per applicant" |
| Step, Singapore live capture at Passport Division counter, dark clothing covering shoulders and chest | SG procedure PDF section 8 |
| Step, Singapore counter collection next working day 2.30pm to 4.00pm | SG procedure PDF section 4 |
| Pitfall, offices open to 5.30pm but passport collection and payment only to 4.30pm | IMI hours: "Isnin-Jumaat : 7.30 pagi - 5.30 petang / \*Jumaat Tutup : 12.15 tengahari - 2.45 petang. \*Waktu urusan kutipan pasport dan bayaran sehingga 4.30 petang setiap hari" |
| Pitfall, Kedah, Kelantan, Terengganu open Sunday to Wednesday, Thursday closes 3.30pm, weekends at UTC | IMI hours: "Ahad-Rabu : 7.30 pagi - 5.30 petang, Khamis: 7.30 pagi - 3.30 petang" for those three offices, plus "\*Untuk urusan pasport pada hujung minggu sila ke UTC" |
| Pitfall, photo spec, white background, .jpg, 100KB to 300KB, no selfie, no polaroid, dark clothing, dark plain headscarf, no glasses or contact lenses | MOP guide PDF page 2 items 1 to 14; MOP T&C "SPESIFIKASI FOTO PASPORT" |
| Pitfall, AI generated or edited photo means rejection and no refund | MOP T&C clause 12: "Keputusan TOLAK boleh diberikan kepada permohonan yang mengemukakan foto AI ... dan wang bayaran TIDAK AKAN DIKEMBALIKAN (No Refund)" |
| Pitfall, passport not collected within 90 days is cancelled with no refund | MOP guide PDF page 5: "PASPORT YANG TIDAK DIPUNGUT SELEPAS 90 HARI AKAN DIBATALKAN DAN TIADA APA-APA BAYARAN BOLEH DITUNTUT DARI KERAJAAN"; also SG procedure PDF section 4.2 |
| Pitfall, remaining validity carried over up to 6 months only, and not for loss, damage or cases under investigation | IMI PMA "Pindahan Baki Tempoh Sah Laku": "Baki tempoh (had maksima 6 bulan sahaja) ... Bukan kes hilang atau rosak; dan Bukan kes dalam siasatan" |
| Pitfall, replacement rates RM400, RM700, RM1,200 for adult 18 to 59 on a 5 year passport | IMI PMA "Kadar Fi Gantian", 5 year table row 1: "RM200 \| RM400 \| RM700 \| RM1,200" |
| Pitfall, New York asks for original current passport, proof of legal status in the US, citizen registration form; cash or money order only from USPS, Western Union or MoneyGram | NY page, items 1, 3, 5 and "The payment must be in cash or money order made payable to 'The Consulate General of Malaysia'" with the money order list |
| Pitfall, New York fees USD70 adult, USD35 senior citizens and children 12 and below | NY page: "Normal Applicants (Age 13 - 59 years old) = USD70.00, Senior Citizens -- 60 years old and above = USD35.00, Children -- 12 years old and below = USD35.00" |
| Pitfall, STO appointments are free and the department appoints no third party | STO disclaimer clause 8: "The Department NEVER appoint any THIRD PARTY to book an appointment. The appointment is FREE OF CHARGE"; SG procedure PDF "THIRD-PARTY SERVICE" section |
| Pitfall, MyOnline Passport terms list only RM200 and RM100, no 10 year option mentioned | MOP T&C clause 5, which lists two rates and no 10 year rate. Stated in the file as a description of what the source contains, not as a rule |

Source URLs cited above: IMI PMA (`https://www.imi.gov.my/index.php/perkhidmatan-utama/pasport/pasport-malaysia-antarabangsa/`), IMI PMA EN (`https://www.imi.gov.my/index.php/en/main-services/passport/malaysian-international-passport/`), IMI charter (`https://www.imi.gov.my/index.php/piagam-pelanggan/`), IMI hours (`https://www.imi.gov.my/index.php/waktu-urusan/`), MOP T&C (`https://imigresen-online.imi.gov.my/eservices/myPasport?passportPMA`), MOP guide PDF (`https://imigresen-online.imi.gov.my/eservices/doc/PanduanMyOnlinePassport.pdf`), SG procedure PDF (`https://www.kln.gov.my/documents/34253/10298265/PASSPORT+RENEWAL+PROCEDURE+%282026%29+05022026.pdf/8bdbf34b-2655-4d39-981f-f25938a1d73e`), SG checklist PDF (`https://www.kln.gov.my/documents/34253/10011737/CHECKLIST+DOCUMENT+REQUIRED+FOR+PASSPORT+APPLICATION+%281%29.pdf/47548635-97ac-45c9-b717-1686b4c1af58`), SG page (`https://www.kln.gov.my/web/sgp_singapore/passport_renewal`), NY page (`https://www.kln.gov.my/web/usa_new-york/passport_renewal`), STO (`https://sto.imi.gov.my/atase/singapura`). All fetched live.

### Government-source contradictions, and how each was modelled

1. **Documents required, domestic page against overseas mission checklists.** IMI PMA lists two items for an adult renewal, MyKad and the previous passport. The Singapore procedure PDF asks for the original passport, MyKad plus one photocopy, and the Singapore pass or PR card plus one photocopy. The New York page asks for the original current passport, MyKad plus one copy front and back, proof of legal status in the US plus one copy, and a consulate specific registration form. Modelled as three separate variants, `kaunter-malaysia`, `luar-negara` and `online-malaysia`, each with its own `official_url`, plus a pitfall telling the reader to follow the mission's own procedure rather than the domestic page.
2. **Fees, RM against foreign currency.** IMI PMA states RM only. Singapore states RM rates payable in SGD cash at the prevailing rate, and its own checklist PDF quotes "SGD 60~65" and "SGD 30~35" with the note that the rate depends on the monthly exchange set by AGC. New York states flat USD70 and USD35. Not resolved by picking a winner: the `luar-negara` variant carries the Singapore rate and notes that other missions set their own, and the New York rate is stated separately under `Jebakan biasa`.
3. **Age brackets.** IMI PMA calls the adult bracket "18 tahun dan ke atas hingga 59 tahun" and treats under 18 as a separate rate. The MyOnline Passport terms and the Singapore and New York pages all use "13 to 59" for the adult rate. Each variant's fee keeps the bracket its own source uses, rather than harmonising them into one figure.
4. **Passport validity offered.** IMI PMA offers both 5 year and 10 year. The Singapore procedure PDF only mentions a 5 year passport. The MyOnline Passport terms list only the two rates that correspond to a 5 year passport. Both options appear only on the `kaunter-malaysia` variant, and `Jebakan biasa` notes that the online terms do not mention a 10 year option.

### Values that could not be sourced, and were omitted

- Processing time for an overseas counter renewal other than Singapore. New York publishes a five working day figure for lost passports only, not for a normal renewal, so no figure was written for other missions.
- A single Malaysia-wide overseas fee. No government source states one.
- Whether a 10 year passport can be obtained through MyOnline Passport. The terms list only the 5 year rates and say nothing either way, so the file reports what the source lists and does not assert an answer.
- The "19 years old" figure that appears once in the Singapore procedure PDF's document table, where section 7 and the checklist PDF both use 18. The content avoids the "19" figure and uses the under-18/18-and-above split both sources agree on.

---

## 2. `tukar-alamat-mykad`

Agency: Jabatan Pendaftaran Negara. Category: identiti.

### Claim table

| Claim as written | Source |
| --- | --- |
| Variant `warganegara` fee RM10.00 | JPN address change (archive capture), "Bayaran/Fi": "Warganegara - Jika pertukaran alamat melibatkan pengeluaran kad baru: RM10.00". Corroborated by JPN replacement at 18 (archive capture): "Warganegara = RM10.00" |
| Variant `bukan-warganegara` fee RM40.00 | JPN address change (archive capture): "Bukan Warganegara - Jika pertukaran alamat melibatkan pengeluaran kad baru: RM40.00" |
| Variant `warganegara` duration, 30 minutes at an office with a distributed printing machine, 5 working days at a Peninsular branch, 7 working days in Sabah, Sarawak and Labuan | JPN IC FAQ (archive capture): "Mykad boleh disiapkan dalam tempoh 30 minit bagi pemohon yang memilih untuk membuat kutipan MyKadnya di Ibu Pejabat JPN dan JPN yang mempunyai mesin cetakan teragih ... MyKad akan disiapkan dalam tempoh 5 hari bekerja. Manakala 7 hari bekerja bagi ... Sabah, Sarawak dan Labuan" |
| Variant `bukan-warganegara` duration stated as not published by JPN | Same FAQ answer (archive capture) ends "Piagam MyKad siap ini hanya melibatkan permohonan dari Warganegara Malaysia dan permohonan tidak bermasalah sahaja". No non-citizen figure was found on any JPN page, so none was written |
| `can_do_online: false` on both variants | JPN address change (archive capture), "Syarat Permohonan": "Pemohon mestilah hadir dimana-mana kaunter JPN"; "Prosedur Permohonan": "Pemohon dikehendaki datang ke Kaunter JPN" |
| Eligibility, Regulation 15 of the National Registration Regulations 1990, residence of 90 days or more | JPN address change (archive capture): "Berdasarkan Peraturan 15, Peraturan-peraturan Pendaftaran Negara 1990 setiap orang yang memiliki kad pengenalan dan bertukar tempat kediaman ke suatu tempat yang seseorang itu akan tinggal selama tempoh 90 hari atau lebih hendaklah membuat gantian penukaran alamat pada kad pengenalan". Also on the MyGOV page (fetched live) |
| Address must be a permanent residence in Malaysia; workplace, office, organisation or P.O. Box not allowed | JPN address change (archive capture): "Alamat mestilah menggunakan alamat tinggal tetap di dalam Malaysia. Alamat tempat bekerja atau pejabat atau organisasi atau alamat peti surat (P.O. Box) tidak dibenarkan" |
| Under 18 must attend with a parent or guardian | JPN address change (archive capture): "Bagi pemohon yang berumur bawah 18 tahun perlu hadir bersama ibu, bapa atau penjaga" |
| Document, original identity card, MyKad or MyPR | JPN address change (archive capture): "Dokumen Pemohon (Asal) Kad Pengenalan"; JPN replacement at 18 (archive capture): "Kad Pengenalan (MyKad atau MyPR)" |
| Document, one address supporting document, original or certified copy, and the full accepted list | JPN address change (archive capture): "Bil elektrik /bil air / bil pembentungan / bil utiliti / cukai pintu / cukai taksiran / borang taksiran cukai pendapatan/ perjanjian jual beli rumah/ perjanjian atau resit sewa rumah / dokumen sokongan dari Penghulu/ Ketua Kampung/ Tuai Rumah / ADUN / Ahli Parlimen / Majikan/ Angkatan Tentera Malaysia (ATM) atau lain-lain dokumen seumpamanya. ( ASAL ATAU SALINAN YANG DISAHKAN )" |
| Step, book an appointment at mytemujanji.jpn.gov.my | JPN IC FAQ (archive capture): "Permohonan temujanji boleh dibuat dengan melayari pautan: https://mytemujanji.jpn.gov.my/" |
| Step and pitfall, JPN accepts cash, credit card, debit card and MEPS | JPN IC FAQ (archive capture): "Ya, JPN turut menerima pembayaran secara elektronik iaitu melalui Kad Kredit, Kad Debit dan MEPS" |
| Pitfall, the chip address cannot be changed on its own, only a replacement card is allowed | JPN IC FAQ (archive capture): "Penukaran alamat pada cip kad pengenalan adalah tidak dibenarkan. Hanya permohonan penukaran alamat yang melibatkan pengeluaran kad pengenalan gantian sahaja dibenarkan" |
| Pitfall, supporting document must be original or certified copy | JPN address change (archive capture), the parenthetical "( ASAL ATAU SALINAN YANG DISAHKAN )" |
| Pitfall, the published timings apply only to citizen applications with no complications | JPN IC FAQ (archive capture), closing sentence of the MyKad timing answer |

Source URLs: JPN address change, `https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-tukar-alamat`, read from the archive capture at `https://web.archive.org/web/20260417034351/https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-tukar-alamat` (17 April 2026). JPN replacement at 18, `https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-ganti`, read from `https://web.archive.org/web/20260417024136/https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-ganti` (17 April 2026). JPN IC FAQ, `https://www.jpn.gov.my/my/soalan-lazim/soalan-lazim-kad-pengenalan`, read from `https://web.archive.org/web/20260623064916/https://www.jpn.gov.my/my/soalan-lazim/soalan-lazim-kad-pengenalan` (23 June 2026). MyGOV, `https://www.malaysia.gov.my/my/categories/pengenalan-diri/daftar-kad-pengenalan/penukaran-alamat-mykad`, fetched live.

### Government-source contradictions, and how each was modelled

None found. No contradiction between JPN sources or between JPN and MyGOV turned up during this pass.

### Values that could not be sourced, and were omitted

- Processing time for non-citizens. Not published on any JPN page found, live or archived. The variant states this plainly instead of carrying a number.
- Counter operating hours for JPN. The JPN "Waktu Operasi Kaunter" page returned 404 from the Internet Archive, and the live host was unreachable. No JPN opening hours or cut-off time were written.

---

## 3. `semak-bayar-saman`

Agencies: JPJ, PDRM and local councils. Category: kenderaan.

### Claim table

| Claim as written | Source |
| --- | --- |
| Variant `jpj` fee, JPJ compound schedule with bands 1 to 15 days, 16 to 30 days, 31 to 60 days | JPJ rates PDF, column headers: "1 hari - 15 hari \| 16 hari - 30 \| 31 hari - 60", against a "Kadar Bayaran" column per offence |
| Variant `jpj` duration, 10 minutes for a compound payment at a counter | JPJ charter, TRANSAKSI PENGUATKUASA: "Pembayaran Kompaun \| 10 Minit" |
| Variant `pdrm` fee, the summons amount with no additional service charge | MyBayar homepage: "Check and pay summon online without service charges"; MyBayar FAQ A8: "Users who register and make payments on the MyBayar portal will not be charged any additional fees other than traffic offense summons" |
| Variant `pdrm` duration, record updated on payment, receipt by email within 48 hours | MyBayar FAQ A6: "The summons record is updated as soon as the user makes the payment. The receipt will be sent via registered email within 48 hours" |
| Variant `pbt` fee, the amount on the compound notice | DBKL FAQ, which describes a "notis kesalahan serta tawaran kompaun" without a fixed public rate. No amount was invented |
| Variant `pbt` duration, DBKL traffic compound payable within 14 days | DBKL FAQ, Jabatan Penguatkuasaan Q2: "Sila buat pembayaran dalam masa 14 hari dimana-mana kaunter bayaran DBKL terdekat" |
| MyBayar eligibility, Malaysian citizens and Permanent Residents aged 18 and above, and must already have a record in the system | MyBayar FAQ A1 and A2 |
| MyBayar cannot check or pay for another person | MyBayar FAQ A11: "Can MyBayar users make checks/payments on behalf of other individuals? No." |
| DBKL compound can be checked by vehicle number or IC number | DBKL FAQ Q11: "Bolehkah notis kompaun disemak berdasarkan nombor kereta atau nombor kad pengenalan? Boleh." |
| Document, JPJ P22 summons and PG2 report where a PG1 notice exists | JPJ pay: "Bagi saman yang ada Notis PG1, Laporan PG2 hendaklah disertakan bersama saman (JPJ P22) dan jumlah bayaran" |
| Document, IC and summons letter for court, authorisation letter for a company | DBKL FAQ Q18: "i. Kad pengenalan ii. Surat saman yang telah diterima iii. Jika sebuah syarikat/firma ... sila kemukakan surat memberi kuasa" |
| Document, copy of payment receipt to cancel a reminder | DBKL FAQ Q12 |
| Payment instrument, Mastercard or Visa debit, credit or prepaid card, or FPX | MyBayar FAQ C1 and D4 |
| Step, MyJPJ checks summons status, MyDigital ID login, Guest Mode | MyJPJ page: "Semakan Saman - Semak status saman JPJ dengan cepat dan mudah", "Log Masuk Menggunakan MYDIGITAL ID", "Mod Tetamu" |
| Step, compoundable summonses payable within the period on the summons; non-compoundable settled in court | JPJ pay: "Saman yang boleh dikompaun boleh dibayar dalam tempoh yang ditetapkan dalam saman tersebut ... Saman yang tidak boleh dikompaun hendaklah diselesaikan di Mahkamah yang ditetapkan dalam notis saman" |
| Step, notice driven summonses need the original notice settled first | JPJ pay: "Bagi saman atas sebab ketidak patuhan kepada notis (Notis Temusiasat 114, Notis Mengemukakan Maklumat Pemandu 115, Notis Arah Periksa 61(1)), Notis asal hendaklah diselesaikan dahulu sebelum bayaran boleh dibuat" |
| Step, where JPJ summonses can be paid, MyJPJ app, JPJ public portal, MyEG, and JPJ state offices, branches, small offices, UTC and JPJ kiosks | JPJ pay, "Dimana Saman Boleh Dibayar": "Melalui aplikasi myJPJ, Portal awam JPJ, dan MyEG. Di mana-mana Pejabat JPJ Negeri, Cawangan, Pejabat Kecil JPJ, UTC & Kios JPJ" |
| Step, 3-D Secure and OTP on card payments | MyBayar FAQ D9 |
| Step, wrong vehicle, go to the issuing traffic branch and lodge a denial complaint | MyBayar FAQ B1 |
| Step, DBKL eRayuan does compound search, appeal submission and appeal status | DBKL eRayuan page: "Semakan/carian kompaun, Permohonan rayuan, Semakan rayuan" |
| Step, pay via Pay@KL or a DBKL counter | DBKL Pay@KL page: "Aplikasi Mudah Alih Pay@KL adalah aplikasi pembayaran perkhidmatan DBKL iaitu Pembayaran Kompaun, Cukai Taksiran, Pembaharuan Lesen dan Bil-bil Perumahan Awam"; DBKL FAQ Jabatan Penguatkuasaan Q2 for the counter |
| Step, confirm settlement via Pay@KL, PBTPay or a Pos Malaysia counter | DBKL FAQ Q13: "Anda boleh menyemak melalui aplikasi Pay@KL atau laman web PBTPay atau kaunter Pos Malaysia" |
| Pitfall, worked example RM100, RM150, RM250 for an expired inspection certificate above 250cc | JPJ rates PDF row 60: "DGN07 05 SEK 66A(1) APJ 1987 TIDAK BERKUAT KUASA PERAKUAN PEMERIKSAAN-KENDERAAN>250CC 100.00 150.00 250.00" |
| Pitfall, outstanding summonses lead to blacklisting, an arrest warrant, and a block on renewing road tax and driving licence, lifted only after all are cleared | MyBayar FAQ B2 |
| Pitfall, DBKL compounds cannot be paid in instalments or by personal cheque | DBKL FAQ Q17: "Bolehkah bayaran kompaun dibuat secara pembayaran ansuran atau menggunakan cek persendirian? Tidak boleh." |
| Pitfall, reminder letters can be cancelled by the Compound Officer on production of a receipt copy | DBKL FAQ Q12 |
| Pitfall, vehicle already sold, submit sale documents or JPJ owner confirmation | DBKL FAQ Q14 |
| Pitfall, compound notice against summons definition | DBKL FAQ Q8: "Notis kompaun adalah notis kesalahan serta tawaran kompaun yang dikeluarkan pada masa sesuatu kesalahan dilakukan. Saman (untuk hadir ke Mahkamah) pula dikeluarkan apabila sesuatu notis kesalahan serta tawaran kompaun tidak dijelaskan bayaran atau sesuatu notis penguatkuasaan tidak dipatuhi dalam tempoh yang ditetapkan" |
| Pitfall, court payment only, court location, 8.30am arrival, 9.00am sitting, dress code | DBKL FAQ Q9 and Q15 and Q16: "Bayaran saman hanya boleh dijelaskan di Mahkamah sahaja pada hari yang telah ditetapkan"; "Menara DBKL 2, Jalan Raja Laut, 50350 Kuala Lumpur. Orang kena Saman perlu hadir di Mahkamah pada pukul 8.30 pagi kerana Mahkamah mula bersidang pada pukul 9.00 pagi"; "Skirt dan seluar pendek, baju tanpa lengan dan t-shirt tidak dibenarkan sama sekali" |

Source URLs: JPJ pay (`https://www.jpj.gov.my/pusat-media-3/informasi-perkhidmatan-jpj/penguatkuasaan/cara-membayar-saman-jpj/`), JPJ rates page (`https://www.jpj.gov.my/pusat-media-3/informasi-perkhidmatan-jpj/penguatkuasaan/pelaksanaan-kadar-kompaun-baharu/`), JPJ rates PDF (`https://www.jpj.gov.my/wp-content/uploads/2022/04/Jadual-Kadar-Kompaun.pdf`), JPJ charter (`https://www.jpj.gov.my/maklumat-korporat-3/piagam-pelanggan-jpj/`), MyJPJ (`https://www.jpj.gov.my/myjpj/`), MyBayar (`https://mybayar.rmp.gov.my/`), MyBayar FAQ (`https://mybayar.rmp.gov.my/en/page/faq`), DBKL eRayuan (`https://www.dbkl.gov.my/perkhidmatan-dalam-talian/e-rayuan`), DBKL Pay@KL (`https://www.dbkl.gov.my/perkhidmatan-dalam-talian/pay-at-kl`), DBKL FAQ (`https://www.dbkl.gov.my/soalan-lazim-mengikut-jabatan`). All fetched live.

MyEG is named as a payment channel only because JPJ's own page names it. It was not used as a source for any value in this procedure.

### Values that could not be sourced, and were omitted

- A headline "typical" summons amount for PDRM. No PDRM page found publishes a rate schedule, and `rilek.pdrm.gov.my` was unreachable with no archive capture. The `pdrm` variant states the fee as the amount on the summons instead.
- PDRM summons discount campaigns. No live PDRM source stating a current discount was found, so nothing was written.
- A JPJ processing time for online payment. The JPJ charter only gives 10 minutes for a counter compound payment, which is scoped to the counter in the file. No online figure was invented.
- Generic local council behaviour beyond DBKL. Only DBKL was verified, so the variant is labelled as the DBKL example rather than presented as covering every council.
- A DBKL appeal decision time. The DBKL client charter page carries no compound or appeal timing, so none was written.

---
id: semak-bayar-saman
# IMPORTANT: every variant's `documents` list below is matched to its Malay
# counterpart in ../procedures/semak-bayar-saman.md BY POSITION, not by any
# per-item key. English documents[i] must be the translation of Malay
# documents[i] for that same variant id. The build validator only checks that
# the two lists have the same length; a reorder that keeps the count the same
# passes the build and silently mislabels every row after the swap. Keep this
# list index-aligned to the Malay source by hand. See the `documents` field doc
# comment on `procedureEnVariantSchema` in src/lib/schema.ts.
variants:
  - id: jpj
    label_en: 'JPJ summons'
    documents:
      - 'Your identity card number or vehicle registration number, for the check'
      - 'The summons number'
      - 'A Mastercard or Visa debit, credit or prepaid card, or an active FPX internet banking account'
      - 'The original JPJ P22 summons, if you are paying at a JPJ counter'
      - 'The PG2 report, if your summons carries a PG1 notice'
      - 'Your identity card and the summons letter, if the summons cannot be compounded and has to be settled in court'
  - id: pdrm
    label_en: 'Police summons'
    documents:
      - 'Your identity card number or vehicle registration number, for the check'
      - 'The summons number'
      - 'A Mastercard or Visa debit, credit or prepaid card, or an active FPX internet banking account'
  - id: pbt
    label_en: 'Local council compound, DBKL example'
    documents:
      - 'Your identity card number or vehicle registration number, for the check'
      - 'The compound notice number'
      - 'A Mastercard or Visa debit, credit or prepaid card, or an active FPX internet banking account'
      - 'Your identity card and the summons letter, if the case has already reached the court'
      - 'An authorisation letter from the director or owner, if a company or firm received the summons and a representative attends court'
      - 'A copy of the payment receipt, if you have already paid but keep receiving reminder letters'
      - 'Vehicle sale documents or JPJ confirmation of the owner on the offence date, if the vehicle was sold before that date'
---

## Who is eligible

- Anyone who has received a summons or a compound notice can check it and pay it.
- For MyBayar PDRM, registration is open to Malaysian citizens and Permanent Residents aged 18 and above, and the user must already have a record or transaction in the MyBayar system.
- MyBayar users cannot check or pay on behalf of another person.
- DBKL compounds can be checked using either the vehicle registration number or the identity card number.

## Steps

### JPJ summons

1. Check the status of your summons through the MyJPJ app. Log in with MyDigital ID, or use Guest Mode for the basic features.
2. Work out whether the summons is compoundable or not. A compoundable summons can be paid within the period stated on the summons itself. A non-compoundable summons has to be settled at the court named in the summons notice.
3. If the summons came from failing to comply with an Investigation Notice 114, a Driver Information Notice 115 or an Inspection Order Notice 61(1), settle the original notice first before payment can be made.
4. Pay through the MyJPJ app, the JPJ public portal or MyEG, or at any JPJ state office, branch, small JPJ office, UTC or JPJ kiosk.

### Police summons

1. Register or log in at https://mybayar.rmp.gov.my
2. Check your list of summonses in the MyBayar Saman portal or app.
3. Pay with FPX, or with a Mastercard or Visa debit, credit or prepaid card. Every card transaction uses 3-D Secure and an OTP from your card issuing bank.
4. The summons record is updated as soon as the payment goes through. The receipt reaches your registered email within 48 hours, and payment history can be printed from the portal.
5. If a summons is recorded against a vehicle registration number that is not your vehicle, go to the traffic branch that issued the summons and lodge a denial complaint at the traffic section.

### Local council compound

1. Check your DBKL compound notice in the eRayuan system, using either the vehicle number or the identity card number.
2. If you disagree with it, submit an appeal through the same eRayuan system, and check the outcome there as well.
3. Pay within 14 days through the Pay@KL app or at any nearest DBKL payment counter.
4. To confirm whether a notice has been settled, check through the Pay@KL app, the PBTPay website or a Pos Malaysia counter.

## Common pitfalls

- JPJ compound rates rise the longer you wait. The JPJ schedule sets three bands, 1 to 15 days, 16 to 30 days, and 31 to 60 days. For example, an expired inspection certificate on a vehicle above 250cc is RM100, then RM150, then RM250.
- Not every JPJ summons can be paid at a counter. A non-compoundable summons has to be settled at the court named in the notice.
- A JPJ summons carrying a PG1 notice cannot be paid unless the PG2 report is submitted together with the JPJ P22 summons and the payment.
- Leaving a summons outstanding can get you blacklisted and an arrest warrant issued, and you will not be allowed to renew your road tax or your driving licence. The block is only lifted once every outstanding summons is cleared.
- MyBayar PDRM will not let you check or pay on behalf of anyone else, so do not count on settling your partner or your parents summonses from your own account.
- DBKL compound payments cannot be made in instalments and cannot be paid with a personal cheque.
- If you have already paid but still receive DBKL reminder letters, the reminder can be cancelled by the Compound Officer provided you produce a copy of the payment receipt. Keep the receipt.
- If a notice arrives but the vehicle was already sold before the offence date, submit the vehicle sale documents or JPJ confirmation of the owner on the offence date, and the notice can be cancelled.
- A compound notice and a summons are not the same thing. A compound notice is the offer issued at the time of the offence. A summons to attend court is issued when the compound is not paid or an enforcement notice is not complied with within the set period.
- A court summons can only be settled at court on the fixed day, not at a counter. For the DBKL Magistrates Court at Menara DBKL 2, Jalan Raja Laut, arrive at 8.30am because the court sits at 9.00am. Skirts, shorts, sleeveless tops and t-shirts are not allowed.

## Official references

- [How to Pay a JPJ Summons, Road Transport Department Malaysia](https://www.jpj.gov.my/pusat-media-3/informasi-perkhidmatan-jpj/penguatkuasaan/cara-membayar-saman-jpj/)
- [Traffic Offence Compound Rates, Road Transport Department Malaysia](https://www.jpj.gov.my/pusat-media-3/informasi-perkhidmatan-jpj/penguatkuasaan/pelaksanaan-kadar-kompaun-baharu/)
- [Compound Rate Schedule, PDF](https://www.jpj.gov.my/wp-content/uploads/2022/04/Jadual-Kadar-Kompaun.pdf)
- [JPJ client charter](https://www.jpj.gov.my/maklumat-korporat-3/piagam-pelanggan-jpj/)
- [MyJPJ app, Road Transport Department Malaysia](https://www.jpj.gov.my/myjpj/)
- [MyBayar PDRM, Royal Malaysia Police](https://mybayar.rmp.gov.my/)
- [MyBayar PDRM FAQ](https://mybayar.rmp.gov.my/en/page/faq)
- [Compound Check and eRayuan, Kuala Lumpur City Hall](https://www.dbkl.gov.my/perkhidmatan-dalam-talian/e-rayuan)
- [Pay@KL app, Kuala Lumpur City Hall](https://www.dbkl.gov.my/perkhidmatan-dalam-talian/pay-at-kl)
- [Departmental FAQ, Kuala Lumpur City Hall](https://www.dbkl.gov.my/soalan-lazim-mengikut-jabatan)

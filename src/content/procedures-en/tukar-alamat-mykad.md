---
id: tukar-alamat-mykad
# IMPORTANT: every variant's `documents` list below is matched to its Malay
# counterpart in ../procedures/tukar-alamat-mykad.md BY POSITION, not by any
# per-item key. English documents[i] must be the translation of Malay
# documents[i] for that same variant id. The build validator only checks that
# the two lists have the same length; a reorder that keeps the count the same
# passes the build and silently mislabels every row after the swap. Keep this
# list index-aligned to the Malay source by hand. See the `documents` field doc
# comment on `procedureEnVariantSchema` in src/lib/schema.ts.
variants:
  - id: warganegara
    label_en: 'Citizen'
    documents:
      - 'Your original identity card, that is your MyKad or MyPR'
      - 'One supporting document for the new address, original or certified copy. Accepted documents are an electricity bill, water bill, sewerage bill, utility bill, quit rent, assessment tax, income tax assessment form, house sale and purchase agreement, house tenancy agreement, rent receipt, or a supporting letter from a Penghulu, Ketua Kampung, Tuai Rumah, state assemblyman, member of parliament, employer or the Malaysian Armed Forces'
      - 'A mother, father or guardian attending with you, if the applicant is under 18'
  - id: bukan-warganegara
    label_en: 'Non-citizen'
    documents:
      - 'Your original identity card, that is your MyKad or MyPR'
      - 'One supporting document for the new address, original or certified copy. Accepted documents are an electricity bill, water bill, sewerage bill, utility bill, quit rent, assessment tax, income tax assessment form, house sale and purchase agreement, house tenancy agreement, rent receipt, or a supporting letter from a Penghulu, Ketua Kampung, Tuai Rumah, state assemblyman, member of parliament, employer or the Malaysian Armed Forces'
      - 'A mother, father or guardian attending with you, if the applicant is under 18'
---

## Who is eligible

- Anyone who holds an identity card and moves to a place where they will live for 90 days or more. This is required by Regulation 15 of the National Registration Regulations 1990.
- You have to appear in person at any JPN counter. There is no online channel for this.
- The new address must be a permanent residential address inside Malaysia. A workplace, office, organisation or P.O. Box address is not allowed.
- Applicants under 18 must attend with a mother, father or guardian.

## Steps

1. If you want to avoid the queue, book an appointment first at https://mytemujanji.jpn.gov.my
2. Go in person to any JPN counter with your original identity card and your address supporting document.
3. Fill in the identity card replacement application at the counter. The new address is recorded and a new card is printed.
4. Pay RM10.00 as a citizen, or RM40.00 as a non-citizen. JPN accepts cash, credit card, debit card and MEPS.
5. Choose where to collect the card. Pick an office with a distributed printing machine if you want it the same day.

## Common pitfalls

- The address on the identity card chip cannot be changed on its own. JPN only allows an address change that comes with a replacement card, so the RM10.00 really is for the new card, not a hidden charge.
- The bill or agreement you bring must be an original or a certified copy. An ordinary photocopy is not enough.
- Office addresses, organisation addresses and P.O. Boxes are not accepted, even if that is where your post actually goes.
- There is no app or portal for an address change. You have to turn up at a JPN counter yourself.
- A child under 18 cannot come alone. A mother, father or guardian has to be there.
- The 30 minute, 5 working day and 7 working day timings only apply to Malaysian citizen applications with no complications. If the application has a problem, those timings do not apply.
- Regulation 15 bites as soon as you move somewhere you will stay for 90 days or more, so do not wait until some other errand forces you to update the address.

## Official references

- [Application to Change Identity Card Address, National Registration Department](https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-tukar-alamat)
- [Internet Archive capture of the page above, taken 17 April 2026](https://web.archive.org/web/20260417034351/https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-tukar-alamat)
- [Application for Identity Card Replacement at 18, National Registration Department](https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-ganti)
- [Internet Archive capture of the page above, taken 17 April 2026](https://web.archive.org/web/20260417024136/https://www.jpn.gov.my/my/perkhidmatan/kad-pengenalan/mykad-ganti)
- [Identity Card FAQ, National Registration Department](https://www.jpn.gov.my/my/soalan-lazim/soalan-lazim-kad-pengenalan)
- [Internet Archive capture of the page above, taken 23 June 2026](https://web.archive.org/web/20260623064916/https://www.jpn.gov.my/my/soalan-lazim/soalan-lazim-kad-pengenalan)
- [JPN Appointment System](https://mytemujanji.jpn.gov.my/)
- [MyKad Address Change, MyGovernment portal](https://www.malaysia.gov.my/my/categories/pengenalan-diri/daftar-kad-pengenalan/penukaran-alamat-mykad)

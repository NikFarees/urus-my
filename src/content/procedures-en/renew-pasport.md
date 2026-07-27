---
id: renew-pasport
# IMPORTANT: every variant's `documents` list below is matched to its Malay
# counterpart in ../procedures/renew-pasport.md BY POSITION, not by any per-item
# key. English documents[i] must be the translation of Malay documents[i] for
# that same variant id. The build validator only checks that the two lists have
# the same length; a reorder that keeps the count the same passes the build and
# silently mislabels every row after the swap. Keep this list index-aligned to
# the Malay source by hand. See the `documents` field doc comment on
# `procedureEnVariantSchema` in src/lib/schema.ts.
variants:
  - id: kaunter-malaysia
    label_en: 'Immigration counter in Malaysia, aged 18 to 59'
    documents:
      - 'MyKad, or the JPN.KPPK 09 temporary identification document if you have no MyKad'
      - 'The last Malaysian passport you used'
  - id: warga-emas
    label_en: 'Immigration counter in Malaysia, aged 60 and above'
    documents:
      - 'MyKad, or the JPN.KPPK 09 temporary identification document if you have no MyKad'
      - 'The last Malaysian passport you used'
  - id: online-malaysia
    label_en: 'MyOnline Passport, collect in Malaysia'
    documents:
      - 'The applicant original MyKad, or the original birth certificate if the applicant has no MyKad yet'
      - 'The current Malaysian passport, the original'
      - 'A printout of the MyOnline Passport payment receipt'
      - 'The applicant birth certificate, for applicants under 18'
      - 'MyKad of the mother, father or legal guardian, for applicants under 18. They have to be there at collection'
  - id: kanak-kanak
    label_en: 'Child under 18 at a counter in Malaysia'
    documents:
      - 'The child MyKad, or the JPN.KPPK 09 temporary identification document if the child has none'
      - 'The applicant birth certificate'
      - 'The last Malaysian passport used'
      - 'MyKad of the mother, father or legal guardian. The mother or father has to be present'
      - 'Home country passport of a mother, father or legal guardian who is not a Malaysian citizen, where relevant'
  - id: singapura-kaunter
    label_en: 'High Commission counter in Singapore'
    documents:
      - 'A printout of the STO appointment slip or the appointment email'
      - 'The current Malaysian passport, the original'
      - 'Your original MyKad and one photocopy'
      - 'Your Singapore IC, Pass, Work Pass or In-Principle Approval letter from ICA or MOM, original and one photocopy'
      - 'The child original birth certificate and one photocopy, for applicants under 18'
      - 'The MyKad or passport of the parents, original and one photocopy, for applicants under 18. One parent has to attend, and both parents have to attend for a child under 13'
      - 'The court letter of child custody, original and one photocopy, if a guardian attends instead of a parent'
      - 'Your original Malaysian marriage certificate and one photocopy, if you want a married name added to the passport'
      - 'Your OKU card, if you are claiming the fee waiver'
  - id: singapura-online
    label_en: 'MyOnline Passport from Singapore'
    documents:
      - 'A printout of the MyOnline Passport Resit Rasmi'
      - 'A printout of the collection appointment email from singapore.imi@mhc.org.sg, or the STO appointment slip'
      - 'The current Malaysian passport, the original'
      - 'Your original MyKad and one photocopy'
      - 'Your Singapore IC, Pass, Work Pass or In-Principle Approval letter from ICA or MOM, original and one photocopy'
---

## Who is eligible

- Malaysian citizens. Applications can be made at every Immigration office in Malaysia and at Malaysian missions abroad.
- For MyOnline Passport you must be 13 or older, and your current passport must still be in your possession, not lost, not damaged, not written on, not water damaged and not burnt.
- Four groups cannot apply online and have to go to a counter: persons with disabilities, children aged 13 and under, students leaving for an undergraduate degree abroad, and haj pilgrims.
- Malaysian citizens who are abroad without legal status, or without a valid visa or long term pass, are not allowed to renew online.
- In Singapore, MyOnline Passport is only for applicants aged 13 and above whose passport has less than 12 months left or has already expired.
- The Singapore counter is for passports with more than 12 months validity, children under 13, holders of a registered OKU card, people who hit trouble applying online, people who received a PERMOHONAN DALAM PROSES or TANGGUH / SIASATAN or REKOD CAP JARI BERMASALAH notice, people with no collection appointment after 8 weeks, and passports that have run out of pages.
- The two Singapore options on this page come from the procedure published by the High Commission of Malaysia in Singapore, and nothing else. Other missions publish their own document lists, rates and timings.

## Steps

### Immigration counter in Malaysia

1. Bring your MyKad and old passport to any Immigration office. The passport collection and payment counters close at 4.30pm.
2. Your photo is taken at the counter with a Facial Live Capture device. No hats, no glasses, no contact lenses, and your forehead must not be covered.
3. Pay the rate for your age. From 18 to 59 that is RM200 for a 5 year passport or RM350 for a 10 year one. From 60 upwards it is RM100 for 5 years or RM175 for 10 years.
4. The passport is ready one hour after payment, under the client charter of the Passport and Travel Document Division.

### MyOnline Passport

1. Go to https://imigresen-online.imi.gov.my/eservices/main and use Check Application Eligibility before you start.
2. Fill in the application and upload a photo that meets the specification. The file must be .jpg, between 100KB and 300KB, with a white background.
3. Pay online with a debit card, credit card or FPX internet banking. Print the receipt and read the notice printed on it.
4. Wait for the decision email from noreplyto@imi.gov.my. Check your SPAM and JUNK folders too. You can also check under Inquiry of the Application Status.
5. When the status becomes PASPORT BOLEH DIPUNGUT, go to the collection office you chose with your original MyKad, your current passport and the printed payment receipt.

### Counter in Singapore

1. Book an appointment at https://sto.imi.gov.my/atase/singapura at least three days ahead. Appointments are free and one appointment covers one applicant. A parent or guardian coming along does not need their own appointment.
2. Attend on your appointment date at the Immigration Division, High Commission of Malaysia, 301 Jervois Road, Singapore 249077.
3. The photo is taken by live capture at the Passport Division counter. Wear dark clothing that covers your shoulders and chest.
4. Pay in cash in SGD at the prevailing exchange rate set by AGC.
5. Collect the passport the next working day, between 2.30pm and 4.00pm.

### MyOnline Passport from Singapore

1. Apply through https://imigresen-online.imi.gov.my/eservices/main and pay online as usual.
2. Allow around 4 weeks for the application to be processed.
3. When the passport is ready, the collection appointment date is emailed to you from singapore.imi@mhc.org.sg within two weeks of the LULUS notice. Check your SPAM and JUNK folders as well.
4. Turn up on that date with the printed MyOnline Passport Resit Rasmi, your current passport, and your MyKad and Singapore pass with photocopies.
5. If you would rather collect in Malaysia even though you picked a Singapore collection point, you do not need to cancel or change the collection place.

### Child under 18

1. The mother or father has to be present with the child when the application is submitted at the counter.
2. Bring the child MyKad or MyKid, the child birth certificate, the child old passport and the mother or father MyKad.
3. Pay RM100 if the child is under 12, or RM200 if the child is under 18. Both are 5 year passports. A 10 year passport is not available to anyone under 18.
4. The mother, father or legal guardian has to come back for the collection. The passport will not be handed over if they are not there.

## Common pitfalls

- The senior citizen rate is easy to miss. The IMI fee table sets a separate rate for applicants aged 60 and above, RM100 for a 5 year passport and RM175 for a 10 year one, not RM200 and RM350. The RM200 and RM350 rates are for ages 18 to 59 only.
- Immigration offices are open until 5.30pm, but passport collection and payment only run until 4.30pm each day. In Kedah, Kelantan and Terengganu the offices open Sunday to Wednesday, and close at 3.30pm on Thursday. For weekend passport business, go to a UTC.
- The MyOnline Passport photo is the most common reason an application is deferred. The background must be white with no shadow, the file must be .jpg between 100KB and 300KB, it cannot be a selfie or a polaroid, clothing must be dark and cover the shoulders and chest, a headscarf must be dark and plain, and glasses and contact lenses are not allowed.
- A photo generated or edited with AI will get the application REJECTED, and the money will not be refunded.
- A passport not collected within 90 days is cancelled, and nothing can be claimed back from the government. You have to apply and pay again.
- The remaining validity on your old passport is carried over for a maximum of 6 months only, and only if the case is not a loss, not damage, and not under investigation.
- Replacement rates for a lost or damaged passport are far higher than the normal rate. For an adult aged 18 to 59 on a 5 year passport, the first replacement is RM400, the second RM700, and the third and beyond RM1,200.
- The two Singapore channels are not the same thing. The counter route with an STO appointment is ready the next working day. MyOnline Passport from Singapore takes four weeks, and then you still wait on an email for the collection date. If you are flying home next week, do not pick the online route.
- The document lists published by overseas missions do not match the list on imi.gov.my, and this page only verifies Singapore. The Consulate General in New York asks for the original current passport, proof of legal status in the United States, and a Malaysian citizen registration form, and only accepts cash or a money order from USPS, Western Union or MoneyGram. Cards are not accepted there. Read the procedure of the mission you are going to before you turn up.
- Overseas fees also differ. New York charges USD70 for adults and USD35 for senior citizens and children aged 12 and below. Singapore uses the RM rate converted to SGD at the monthly exchange rate.
- The MyOnline Passport terms list only RM200 and RM100, which are the 5 year rates. A 10 year option is not mentioned there, so do not assume you can apply for a 10 year passport online.
- STO appointments are free. The department has never appointed any third party to book appointments or submit online applications on your behalf.

## Official references

- [Malaysian International Passport, Immigration Department of Malaysia](https://www.imi.gov.my/index.php/en/main-services/passport/malaysian-international-passport/)
- [Client charter, Passport and Travel Document Division](https://www.imi.gov.my/index.php/piagam-pelanggan/)
- [Immigration office operating hours](https://www.imi.gov.my/index.php/waktu-urusan/)
- [MyOnline Passport terms and conditions](https://imigresen-online.imi.gov.my/eservices/myPasport?passportPMA)
- [MyOnline Passport application process guide, PDF](https://imigresen-online.imi.gov.my/eservices/doc/PanduanMyOnlinePassport.pdf)
- [Passport Renewal, High Commission of Malaysia in Singapore](https://www.kln.gov.my/web/sgp_singapore/passport_renewal)
- [Renewal of Malaysia International Passport Procedure, Singapore, PDF](https://www.kln.gov.my/documents/34253/10298265/PASSPORT+RENEWAL+PROCEDURE+%282026%29+05022026.pdf/8bdbf34b-2655-4d39-981f-f25938a1d73e)
- [Documents Required for Passport Application, Singapore, PDF](https://www.kln.gov.my/documents/34253/10011737/CHECKLIST+DOCUMENT+REQUIRED+FOR+PASSPORT+APPLICATION+%281%29.pdf/47548635-97ac-45c9-b717-1686b4c1af58)
- [Passport Renewal, Consulate General of Malaysia in New York](https://www.kln.gov.my/web/usa_new-york/passport_renewal)
- [Online Appointment System, Immigration Attache Singapore](https://sto.imi.gov.my/atase/singapura)

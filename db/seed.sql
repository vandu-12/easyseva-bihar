-- SEED DATA: TO BE VERIFIED against official websites. last_verified stays NULL until checked.

-- Aadhaar Card (to be verified)
INSERT IGNORE INTO documents (slug,category,state,name_en,name_hi,eligibility_en,eligibility_hi,official_url) VALUES ('aadhaar','identity','All India','Aadhaar Card','आधार कार्ड','Residents of India.','भारत के निवासी।','https://uidai.gov.in');
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,1,'Open the official website and check the latest rules.','आधिकारिक वेबसाइट खोलें और नए नियम जाँचें।' FROM documents WHERE slug='aadhaar';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,2,'Visit an Aadhaar enrolment centre, fill the form and give biometrics.','आधार नामांकन केंद्र जाएँ, फ़ॉर्म भरें और बायोमेट्रिक दें।' FROM documents WHERE slug='aadhaar';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,3,'Keep the acknowledgement number and track the status.','पावती संख्या संभालकर रखें और स्थिति देखें।' FROM documents WHERE slug='aadhaar';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,1,'Identity proof','पहचान प्रमाण' FROM documents WHERE slug='aadhaar';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,2,'Address proof','पते का प्रमाण' FROM documents WHERE slug='aadhaar';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,3,'Date of birth proof','जन्म तिथि प्रमाण' FROM documents WHERE slug='aadhaar';

-- PAN Card (to be verified)
INSERT IGNORE INTO documents (slug,category,state,name_en,name_hi,eligibility_en,eligibility_hi,official_url) VALUES ('pan','identity','All India','PAN Card','पैन कार्ड','Any person who needs a PAN for tax or financial work.','जिसे टैक्स या वित्तीय काम के लिए पैन चाहिए।','https://www.incometax.gov.in');
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,1,'Open the official website and check the latest rules.','आधिकारिक वेबसाइट खोलें और नए नियम जाँचें।' FROM documents WHERE slug='pan';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,2,'Choose the PAN application service, fill the form and submit documents.','पैन आवेदन सेवा चुनें, फ़ॉर्म भरें और दस्तावेज़ जमा करें।' FROM documents WHERE slug='pan';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,3,'Keep the acknowledgement number and track the status.','पावती संख्या संभालकर रखें और स्थिति देखें।' FROM documents WHERE slug='pan';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,1,'Identity proof','पहचान प्रमाण' FROM documents WHERE slug='pan';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,2,'Address proof','पते का प्रमाण' FROM documents WHERE slug='pan';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,3,'Date of birth proof','जन्म तिथि प्रमाण' FROM documents WHERE slug='pan';

-- Passport (to be verified)
INSERT IGNORE INTO documents (slug,category,state,name_en,name_hi,eligibility_en,eligibility_hi,official_url) VALUES ('passport','travel','All India','Passport','पासपोर्ट','Citizens of India.','भारत के नागरिक।','https://www.passportindia.gov.in');
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,1,'Open the official website and check the latest rules.','आधिकारिक वेबसाइट खोलें और नए नियम जाँचें।' FROM documents WHERE slug='passport';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,2,'Register, fill the form, book an appointment and visit the Passport Seva Kendra with originals.','रजिस्टर करें, फ़ॉर्म भरें, अपॉइंटमेंट लें और मूल दस्तावेज़ लेकर पासपोर्ट सेवा केंद्र जाएँ।' FROM documents WHERE slug='passport';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,3,'Keep the acknowledgement number and track the status.','पावती संख्या संभालकर रखें और स्थिति देखें।' FROM documents WHERE slug='passport';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,1,'Identity proof','पहचान प्रमाण' FROM documents WHERE slug='passport';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,2,'Address proof','पते का प्रमाण' FROM documents WHERE slug='passport';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,3,'Date of birth proof','जन्म तिथि प्रमाण' FROM documents WHERE slug='passport';

-- Income Certificate (to be verified)
INSERT IGNORE INTO documents (slug,category,state,name_en,name_hi,eligibility_en,eligibility_hi,official_url) VALUES ('income-certificate','certificate','Bihar','Income Certificate','आय प्रमाण पत्र','Residents of Bihar.','बिहार के निवासी।','https://serviceonline.bihar.gov.in');
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,1,'Open the official website and check the latest rules.','आधिकारिक वेबसाइट खोलें और नए नियम जाँचें।' FROM documents WHERE slug='income-certificate';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,2,'Select income certificate under RTPS services, fill the form and submit.','आरटीपीएस सेवाओं में आय प्रमाण पत्र चुनें, फ़ॉर्म भरकर जमा करें।' FROM documents WHERE slug='income-certificate';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,3,'Keep the acknowledgement number and track the status.','पावती संख्या संभालकर रखें और स्थिति देखें।' FROM documents WHERE slug='income-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,1,'Identity proof','पहचान प्रमाण' FROM documents WHERE slug='income-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,2,'Income details','आय का विवरण' FROM documents WHERE slug='income-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,3,'Passport-size photo','पासपोर्ट साइज़ फोटो' FROM documents WHERE slug='income-certificate';

-- Caste Certificate (to be verified)
INSERT IGNORE INTO documents (slug,category,state,name_en,name_hi,eligibility_en,eligibility_hi,official_url) VALUES ('caste-certificate','certificate','Bihar','Caste Certificate','जाति प्रमाण पत्र','Residents of Bihar belonging to a listed category.','सूचीबद्ध वर्ग के बिहार निवासी।','https://serviceonline.bihar.gov.in');
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,1,'Open the official website and check the latest rules.','आधिकारिक वेबसाइट खोलें और नए नियम जाँचें।' FROM documents WHERE slug='caste-certificate';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,2,'Select caste certificate under RTPS services, fill the form and submit.','आरटीपीएस सेवाओं में जाति प्रमाण पत्र चुनें, फ़ॉर्म भरकर जमा करें।' FROM documents WHERE slug='caste-certificate';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,3,'Keep the acknowledgement number and track the status.','पावती संख्या संभालकर रखें और स्थिति देखें।' FROM documents WHERE slug='caste-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,1,'Identity proof','पहचान प्रमाण' FROM documents WHERE slug='caste-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,2,'Address proof','पते का प्रमाण' FROM documents WHERE slug='caste-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,3,'Passport-size photo','पासपोर्ट साइज़ फोटो' FROM documents WHERE slug='caste-certificate';

-- Residence Certificate (to be verified)
INSERT IGNORE INTO documents (slug,category,state,name_en,name_hi,eligibility_en,eligibility_hi,official_url) VALUES ('residence-certificate','certificate','Bihar','Residence Certificate','निवास प्रमाण पत्र','Residents of Bihar.','बिहार के निवासी।','https://serviceonline.bihar.gov.in');
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,1,'Open the official website and check the latest rules.','आधिकारिक वेबसाइट खोलें और नए नियम जाँचें।' FROM documents WHERE slug='residence-certificate';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,2,'Select residence certificate under RTPS services, fill the form and submit.','आरटीपीएस सेवाओं में निवास प्रमाण पत्र चुनें, फ़ॉर्म भरकर जमा करें।' FROM documents WHERE slug='residence-certificate';
INSERT IGNORE INTO steps (document_id,step_no,text_en,text_hi) SELECT id,3,'Keep the acknowledgement number and track the status.','पावती संख्या संभालकर रखें और स्थिति देखें।' FROM documents WHERE slug='residence-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,1,'Identity proof','पहचान प्रमाण' FROM documents WHERE slug='residence-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,2,'Address proof','पते का प्रमाण' FROM documents WHERE slug='residence-certificate';
INSERT IGNORE INTO requirements (document_id,sort_no,item_en,item_hi) SELECT id,3,'Passport-size photo','पासपोर्ट साइज़ फोटो' FROM documents WHERE slug='residence-certificate';

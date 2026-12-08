/* Country presets chosen at first launch. They set currency, weekend, prayer method (used from phase B) and cities.
   workDays: 0 Sun … 6 Sat. Coordinates are city centres — the app never stores an exact address. */
const COUNTRIES={
 QA:{n:['قطر','Qatar','Qatar'],cur:'QAR',sym:['ر.ق','QAR','QAR'],tz:'Asia/Qatar',work:[0,1,2,3,4],pray:{fajr:18,isha:90},
  cities:{doha:[['الدوحة','Doha'],25.2854,51.531],rayyan:[['الريان','Al Rayyan'],25.293,51.424],wakrah:[['الوكرة','Al Wakrah'],25.166,51.603],lusail:[['لوسيل','Lusail'],25.42,51.49],khor:[['الخور','Al Khor'],25.684,51.505],umm_salal:[['أم صلال','Umm Salal'],25.4155,51.405]}},
 AE:{n:['الإمارات','United Arab Emirates','Émirats arabes unis'],cur:'AED',sym:['د.إ','AED','AED'],tz:'Asia/Dubai',work:[1,2,3,4,5],pray:{fajr:18.2,isha:18.2},
  cities:{dubai:[['دبي','Dubai'],25.2048,55.2708],abudhabi:[['أبوظبي','Abu Dhabi'],24.4539,54.3773],sharjah:[['الشارقة','Sharjah'],25.3463,55.4209],ajman:[['عجمان','Ajman'],25.4052,55.5136],alain:[['العين','Al Ain'],24.2075,55.7447],rak:[['رأس الخيمة','Ras Al Khaimah'],25.8007,55.9762],fujairah:[['الفجيرة','Fujairah'],25.1288,56.3265]}},
 TN:{n:['تونس','Tunisia','Tunisie'],cur:'TND',sym:['د.ت','TND','DT'],tz:'Africa/Tunis',work:[1,2,3,4,5],pray:{fajr:18,isha:18},
  cities:{tunis:[['تونس العاصمة','Tunis'],36.8065,10.1815],ariana:[['أريانة','Ariana'],36.8665,10.1647],sfax:[['صفاقس','Sfax'],34.7406,10.7603],sousse:[['سوسة','Sousse'],35.8256,10.6084],monastir:[['المنستير','Monastir'],35.7643,10.8113],nabeul:[['نابل','Nabeul'],36.4561,10.7376],bizerte:[['بنزرت','Bizerte'],37.2744,9.8739],kairouan:[['القيروان','Kairouan'],35.6781,10.0963],gabes:[['قابس','Gabès'],33.8815,10.0982],djerba:[['جربة','Djerba'],33.8076,10.8451]}},
 SA:{n:['السعودية','Saudi Arabia','Arabie saoudite'],cur:'SAR',sym:['ر.س','SAR','SAR'],tz:'Asia/Riyadh',work:[0,1,2,3,4],pray:{fajr:18.5,isha:90},
  cities:{riyadh:[['الرياض','Riyadh'],24.7136,46.6753],jeddah:[['جدة','Jeddah'],21.5433,39.1728],dammam:[['الدمام','Dammam'],26.4207,50.0888],makkah:[['مكة المكرمة','Makkah'],21.3891,39.8579],madinah:[['المدينة المنورة','Madinah'],24.5247,39.5692]}},
 KW:{n:['الكويت','Kuwait','Koweït'],cur:'KWD',sym:['د.ك','KWD','KWD'],tz:'Asia/Kuwait',work:[0,1,2,3,4],pray:{fajr:18,isha:17.5},cities:{kuwait:[['مدينة الكويت','Kuwait City'],29.3759,47.9774]}},
 BH:{n:['البحرين','Bahrain','Bahreïn'],cur:'BHD',sym:['د.ب','BHD','BHD'],tz:'Asia/Bahrain',work:[0,1,2,3,4],pray:{fajr:18,isha:17},cities:{manama:[['المنامة','Manama'],26.2285,50.586]}},
 OM:{n:['عُمان','Oman','Oman'],cur:'OMR',sym:['ر.ع','OMR','OMR'],tz:'Asia/Muscat',work:[0,1,2,3,4],pray:{fajr:18,isha:18},cities:{muscat:[['مسقط','Muscat'],23.588,58.3829]}},
 EG:{n:['مصر','Egypt','Égypte'],cur:'EGP',sym:['ج.م','EGP','EGP'],tz:'Africa/Cairo',work:[0,1,2,3,4],pray:{fajr:19.5,isha:17.5},cities:{cairo:[['القاهرة','Cairo'],30.0444,31.2357],giza:[['الجيزة','Giza'],30.0131,31.2089],alex:[['الإسكندرية','Alexandria'],31.2001,29.9187]}},
 MA:{n:['المغرب','Morocco','Maroc'],cur:'MAD',sym:['د.م','MAD','DH'],tz:'Africa/Casablanca',work:[1,2,3,4,5],pray:{fajr:19,isha:17},cities:{casablanca:[['الدار البيضاء','Casablanca'],33.5731,-7.5898],rabat:[['الرباط','Rabat'],34.0209,-6.8416],marrakech:[['مراكش','Marrakech'],31.6295,-7.9811],tangier:[['طنجة','Tangier'],35.7595,-5.834],fes:[['فاس','Fès'],34.0181,-5.0078]}},
 DZ:{n:['الجزائر','Algeria','Algérie'],cur:'DZD',sym:['د.ج','DZD','DA'],tz:'Africa/Algiers',work:[0,1,2,3,4],pray:{fajr:18,isha:17},cities:{algiers:[['الجزائر العاصمة','Algiers'],36.7538,3.0588],oran:[['وهران','Oran'],35.6971,-0.6308],constantine:[['قسنطينة','Constantine'],36.365,6.6147]}},
 JO:{n:['الأردن','Jordan','Jordanie'],cur:'JOD',sym:['د.أ','JOD','JOD'],tz:'Asia/Amman',work:[0,1,2,3,4],pray:{fajr:18,isha:18},cities:{amman:[['عمّان','Amman'],31.9454,35.9284]}},
 LB:{n:['لبنان','Lebanon','Liban'],cur:'LBP',sym:['ل.ل','LBP','LBP'],tz:'Asia/Beirut',work:[1,2,3,4,5],pray:{fajr:18,isha:17},cities:{beirut:[['بيروت','Beirut'],33.8938,35.5018]}},
 FR:{n:['فرنسا','France','France'],cur:'EUR',sym:['€','€','€'],tz:'Europe/Paris',work:[1,2,3,4,5],pray:{fajr:12,isha:12},cities:{paris:[['باريس','Paris'],48.8566,2.3522],lyon:[['ليون','Lyon'],45.764,4.8357],marseille:[['مرسيليا','Marseille'],43.2965,5.3698]}},
 XX:{n:['دولة أخرى','Another country','Autre pays'],cur:'USD',sym:['$','$','$'],tz:'',work:[1,2,3,4,5],pray:{fajr:18,isha:17},cities:{}}
};
function countryOf(p){return COUNTRIES[p&&p.country]||COUNTRIES.XX}
function cityPoint(p){const c=countryOf(p),x=c.cities[p.city];return x?{lat:x[1],lng:x[2]}:(p.cityPoint||{lat:25.2854,lng:51.531})}
if(typeof module!=='undefined')module.exports={COUNTRIES,countryOf,cityPoint};

// Arabic text is the key, so Arabic needs no table. Changing language reloads the page.
const DICT = {
 "تحتاج مراجعة": ["À vérifier", "Needs review"],
 "استورد ملف المراجع لتظهر الحاقنات المرتبطة": ["Importez le fichier des références pour voir les injecteurs liés", "Import the reference file to see related injectors"],
 "حاقنات مرتبطة بـ": ["Injecteurs liés à", "Injectors related to"],
 "من ملف المراجع، غير مؤكدة. تحقق من الرقم المكتوب على القطعة.": ["Issus du fichier de références, non vérifiés. Vérifiez le numéro inscrit sur la pièce.", "From the reference file, unverified. Check the number written on the part."],
 "الحاقنات": ["Injecteurs", "Injectors"],
 "مرجع الحاقنات": ["Références injecteurs", "Injector references"],
 "تبقى هذه البيانات على هذا الجهاز فقط. استوردها على كل جهاز تريد استعمالها فيه.": ["Ces données restent sur cet appareil. Importez-les sur chaque appareil où vous en avez besoin.", "This data stays on this device. Import it on each device where you need it."],
 "استيراد ملف المراجع": ["Importer le fichier des références", "Import reference file"],
 "ابحث برقم الحاقن أو المحرك أو الفوهة أو السيارة": ["Chercher par n° d’injecteur, moteur, buse ou véhicule", "Search by injector number, engine, nozzle or car"],
 "لم تستورد أي مراجع بعد": ["Aucune référence importée", "No references imported yet"],
 "تم الاستيراد": ["Importé", "Imported"],
 "الملف غير صالح": ["Fichier non valide", "Invalid file"],
 "الضغط (bar)": ["Pression (bar)", "Pressure (bar)"],
 "رأس الرش": ["Buse", "Nozzle"],
 "صمام التحكم": ["Valve de commande", "Control valve"],
 "افتراضية، قِس قبل التركيب": ["par défaut, mesurer avant montage", "default, measure before fitting"],
 "حلقة النحاس": ["Rondelle cuivre", "Copper washer"],
 "صفحة الحاقن": ["Fiche injecteur", "Injector page"],
 "فهرس الحاقنات FuelPartsDB": ["Catalogue injecteurs FuelPartsDB", "FuelPartsDB injector catalogue"],
 "لم تسجل أرقام القطع لهذا المحرك. أضفها من صفحة المحركات.": ["Aucune référence de pièces pour ce moteur. Ajoutez-les depuis la page Moteurs.", "No part numbers recorded for this engine. Add them on the Engines page."],
 "الزبون والسيارة": ["Client et véhicule", "Customer and car"],
 "الشكوى والعامل": ["Plainte et ouvrier", "Complaint and worker"],
 "التالي": ["Suivant", "Next"],
 "السابق": ["Précédent", "Back"],
 "استلام": ["Réception", "Received"],
 "فحص": ["Diagnostic", "Inspection"],
 "إصلاح": ["Réparation", "Repair"],
 "تسليم": ["Livraison", "Delivered"],
 "الورشة": ["Atelier", "Workshop"],
 "سيارات في الورشة": ["Véhicules à l’atelier", "Cars in the workshop"],
 "رقم اللوحة أو اسم الزبون": ["Immatriculation ou nom du client", "Plate or customer name"],
 "استقبال سيارة": ["Réception", "Check in a car"],
 "عدد السيارات": ["Véhicules", "Cars"],
 "متأخرة": ["en retard", "overdue"],
 "التقرير": ["Rapport", "Report"],
 "لم يعين": ["non assigné", "unassigned"],
 "اليوم": ["aujourd’hui", "today"],
 "واتساب": ["WhatsApp", "WhatsApp"],
 "طباعة": ["Imprimer", "Print"],
 "لا توجد سيارات في الورشة الآن": ["Aucun véhicule à l’atelier", "No cars in the workshop now"],
 "والطرازات على مستوى العائلة من": ["et les modèles (niveau famille) d’après", "and family-level models from"],
 "الطرازات على مستوى العائلة": ["modèles au niveau de la famille", "family-level models"],
 "المورد حسب القوة": ["fournisseur selon la puissance", "supplier depends on power"],
 "ونظام الحقن من": ["et l’injection d’après", "and injection system from"],
 "ملف رموز": ["Fiche des codes", "Code list"],
 "و": ["et", "and"],

 "لم يُقبل الحفظ على الخادم": [
  "Le serveur a refusé l’enregistrement",
  "The server rejected the save"
 ],
 "شاشة بيضاء": [
  "Écran blanc",
  "Light screen"
 ],
 "شاشة سوداء": [
  "Écran noir",
  "Dark screen"
 ],
 "حسب النظام": [
  "Selon le système",
  "Follow system"
 ],
 "تسجيل الدخول": [
  "Connexion",
  "Sign in"
 ],
 "ادخل بحساب Google. لا يرى البيانات إلا الأعضاء المقبولون.": [
  "Connectez-vous avec Google. Seuls les membres acceptés voient les données.",
  "Sign in with Google. Only approved members can see the data."
 ],
 "تسجيل الدخول لا يعمل بفتح الملف مباشرة من الهاتف. يجب رفعه أولا إلى GitHub Pages.": [
  "La connexion ne fonctionne pas en ouvrant le fichier directement sur le téléphone. Il faut d’abord le mettre en ligne sur GitHub Pages.",
  "Sign-in does not work when the file is opened directly on the phone. It must first be uploaded to GitHub Pages."
 ],
 "الدخول بحساب Google": [
  "Se connecter avec Google",
  "Sign in with Google"
 ],
 "أضف النطاق": [
  "Ajoutez le domaine",
  "Add the domain"
 ],
 "في Firebase: Authentication ثم Settings ثم Authorized domains": [
  "dans Firebase : Authentication puis Settings puis Authorized domains",
  "in Firebase: Authentication, then Settings, then Authorized domains"
 ],
 "تعذر الدخول": [
  "Échec de la connexion",
  "Sign-in failed"
 ],
 "جارٍ التحقق من العضوية…": [
  "Vérification de l’adhésion…",
  "Checking membership…"
 ],
 "تعذر التحقق": [
  "Vérification impossible",
  "Could not verify"
 ],
 "حسابك لم يُقبل بعد": [
  "Votre compte n’est pas encore accepté",
  "Your account is not approved yet"
 ],
 "تأكد من الإنترنت.": [
  "Vérifiez la connexion Internet.",
  "Check your internet connection."
 ],
 "اكتب اسمك وأرسل طلب الانضمام، ثم انتظر موافقة مدير الورشة.": [
  "Écrivez votre nom, envoyez la demande, puis attendez l’accord du responsable de l’atelier.",
  "Enter your name, send the join request, then wait for the workshop manager to approve it."
 ],
 "اسمك": [
  "Votre nom",
  "Your name"
 ],
 "إرسال طلب الانضمام": [
  "Envoyer la demande",
  "Send join request"
 ],
 "المعرّف (UID)": [
  "Identifiant (UID)",
  "ID (UID)"
 ],
 "نسخ المعرّف": [
  "Copier l’identifiant",
  "Copy ID"
 ],
 "إعادة التحقق": [
  "Vérifier à nouveau",
  "Check again"
 ],
 "خروج": [
  "Quitter",
  "Exit"
 ],
 "تم النسخ": [
  "Copié",
  "Copied"
 ],
 "اكتب اسمك": [
  "Écrivez votre nom",
  "Enter your name"
 ],
 "جارٍ الإرسال…": [
  "Envoi…",
  "Sending…"
 ],
 "وصل طلبك. بعد موافقة المدير اضغط «إعادة التحقق».": [
  "Demande reçue. Après l’accord du responsable, touchez « Vérifier à nouveau ».",
  "Request received. Once the manager approves, tap “Check again”."
 ],
 "تعذر إرسال الطلب. أرسل المعرّف (UID) إلى المدير.": [
  "Envoi impossible. Transmettez l’identifiant (UID) au responsable.",
  "Could not send the request. Give the ID (UID) to the manager."
 ],
 "دون إنترنت": [
  "Hors ligne",
  "Offline"
 ],
 "بانتظار المزامنة…": [
  "En attente de synchronisation…",
  "Waiting to sync…"
 ],
 "متزامن": [
  "Synchronisé",
  "Synced"
 ],
 "تعذرت قراءة البيانات": [
  "Lecture des données impossible",
  "Could not read the data"
 ],
 "الإعدادات": [
  "Réglages",
  "Settings"
 ],
 "النظام غير مسجل": [
  "Système non enregistré",
  "System not recorded"
 ],
 "غير مؤكد)": [
  "non vérifié)",
  "unverified)"
 ],
 "اسم الزبون": [
  "Nom du client",
  "Customer name"
 ],
 "الهاتف": [
  "Téléphone",
  "Phone"
 ],
 "لوحة الترقيم (الرقم - الصنف والسنة - الولاية)": [
  "Immatriculation (numéro - catégorie et année - wilaya)",
  "Plate (number - class and year - wilaya)"
 ],
 "الرقم التسلسلي للهيكل (VIN)": [
  "Numéro de châssis (VIN)",
  "Chassis number (VIN)"
 ],
 "الماركة": [
  "Marque",
  "Brand"
 ],
 "اكتب حرفا": [
  "Tapez une lettre",
  "Type a letter"
 ],
 "نوع السيارة": [
  "Modèle",
  "Model"
 ],
 "حسب الماركة": [
  "Selon la marque",
  "By brand"
 ],
 "سنة الإنتاج": [
  "Année de production",
  "Production year"
 ],
 "أربعة أرقام مثل 2008": [
  "Quatre chiffres, ex. 2008",
  "Four digits, e.g. 2008"
 ],
 "اللون": [
  "Couleur",
  "Colour"
 ],
 "العداد (كلم)": [
  "Kilométrage (km)",
  "Odometer (km)"
 ],
 "المحرك ونظام الحقن (من قاعدة المحركات)": [
  "Moteur et injection (base des moteurs)",
  "Engine and injection (engine database)"
 ],
 "نوع النظام": [
  "Type de système",
  "System type"
 ],
 "غير مسجل": [
  "Non enregistré",
  "Not recorded"
 ],
 "المحفوظ": [
  "Enregistré",
  "Saved"
 ],
 "محركات": [
  "Moteurs",
  "Engines"
 ],
 "كل المحركات": [
  "Tous les moteurs",
  "All engines"
 ],
 "الأخرى": [
  "(autres)",
  "(other)"
 ],
 "كل محركات": [
  "Tous les moteurs",
  "All engines of"
 ],
 "لا توجد محركات لماركة": [
  "Aucun moteur pour la marque",
  "No engines for brand"
 ],
 "في القاعدة. أضفها من صفحة المحركات.": [
  "dans la base. Ajoutez-les depuis la page Moteurs.",
  "in the database. Add them from the Engines page."
 ],
 "لا يوجد محرك خاص بهذا النوع، فتظهر كل محركات الماركة.": [
  "Aucun moteur propre à ce modèle : tous les moteurs de la marque sont affichés.",
  "No engine specific to this model, so all engines of the brand are shown."
 ],
 "تنبيه: رقم الهيكل لا يحتوي عادة على I أو O أو Q": [
  "Attention : un VIN ne contient normalement pas I, O ni Q",
  "Note: a VIN normally has no I, O or Q"
 ],
 "من 17 خانة": [
  "caractères sur 17",
  "of 17 characters"
 ],
 "الجانب الأيسر": [
  "Côté gauche",
  "Left side"
 ],
 "الجانب الأيمن": [
  "Côté droit",
  "Right side"
 ],
 "الأمام": [
  "Avant",
  "Front"
 ],
 "الخلف": [
  "Arrière",
  "Rear"
 ],
 "خدش": [
  "Rayure",
  "Scratch"
 ],
 "ضربة": [
  "Choc",
  "Dent"
 ],
 "اختر النوع ثم المس مكان الضرر على المجسم.": [
  "Choisissez le type puis touchez l’endroit du dommage sur le schéma.",
  "Choose the type, then tap the damaged spot on the diagram."
 ],
 "ملاحظة": [
  "Remarque",
  "Note"
 ],
 "استقبال سيارة جديدة": [
  "Réception d’un véhicule",
  "New vehicle intake"
 ],
 "الخدوش والضربات": [
  "Rayures et chocs",
  "Scratches and dents"
 ],
 "تاريخ الدخول": [
  "Date d’entrée",
  "Date in"
 ],
 "شكوى الزبون": [
  "Réclamation du client",
  "Customer complaint"
 ],
 "الأعطال الملاحظة عند الاستلام": [
  "Défauts constatés à la réception",
  "Faults noted at reception"
 ],
 "العامل المكلف": [
  "Ouvrier chargé",
  "Assigned worker"
 ],
 "حفظ السيارة": [
  "Enregistrer le véhicule",
  "Save vehicle"
 ],
 "حفظ وإرسال التقرير بالواتساب": [
  "Enregistrer et envoyer par WhatsApp",
  "Save and send by WhatsApp"
 ],
 "هذه اللوحة أو رقم الهيكل مسجلان": [
  "Cette immatriculation ou ce VIN est déjà enregistré",
  "This plate or VIN is already registered"
 ],
 "فتح ملفها وإضافة زيارة": [
  "Ouvrir la fiche et ajouter une visite",
  "Open the file and add a visit"
 ],
 "أدخل لوحة الترقيم أو رقم الهيكل": [
  "Saisissez l’immatriculation ou le VIN",
  "Enter the plate or the VIN"
 ],
 "أدخل رقم هاتف الزبون الصحيح لإرسال التقرير": [
  "Saisissez un numéro de téléphone valide pour envoyer le rapport",
  "Enter a valid customer phone number to send the report"
 ],
 "توجد سيارة بنفس اللوحة أو رقم الهيكل. هل تريد إنشاء سجل جديد منفصل؟": [
  "Un véhicule a la même immatriculation ou le même VIN. Créer une fiche séparée ?",
  "A vehicle has the same plate or VIN. Create a separate record?"
 ],
 "تم الحفظ": [
  "Enregistré",
  "Saved"
 ],
 "ابحث: لوحة، زبون، عامل، VIN، محرك، عطل": [
  "Chercher : immatriculation, client, ouvrier, VIN, moteur, panne",
  "Search: plate, customer, worker, VIN, engine, fault"
 ],
 "العامل": [
  "Ouvrier",
  "Worker"
 ],
 "لا توجد نتائج": [
  "Aucun résultat",
  "No results"
 ],
 "جارٍ التحميل…": [
  "Chargement…",
  "Loading…"
 ],
 "السجل غير موجود": [
  "Fiche introuvable",
  "Record not found"
 ],
 "بيانات السيارة (تعديل)": [
  "Données du véhicule (modifier)",
  "Vehicle details (edit)"
 ],
 "حفظ التعديل": [
  "Enregistrer les modifications",
  "Save changes"
 ],
 "حذف السيارة": [
  "Supprimer le véhicule",
  "Delete vehicle"
 ],
 "المحرك": [
  "Moteur",
  "Engine"
 ],
 "الحقن": [
  "Injection",
  "Injection"
 ],
 "زيارة جديدة": [
  "Nouvelle visite",
  "New visit"
 ],
 "حذف السيارة وكل زياراتها نهائيا؟": [
  "Supprimer définitivement le véhicule et toutes ses visites ?",
  "Permanently delete the vehicle and all its visits?"
 ],
 "زيارة": [
  "Visite",
  "Visit"
 ],
 "منتهية": [
  "Terminée",
  "Done"
 ],
 "قيد العمل": [
  "En cours",
  "In progress"
 ],
 "طباعة وصل الاستلام": [
  "Imprimer le bon de réception",
  "Print reception receipt"
 ],
 "مشاركة الوصل": [
  "Partager le bon",
  "Share receipt"
 ],
 "تاريخ الخروج": [
  "Date de sortie",
  "Date out"
 ],
 "الحالة": [
  "État",
  "Status"
 ],
 "الأعطال": [
  "Défauts",
  "Faults"
 ],
 "الإصلاحات": [
  "Réparations",
  "Repairs"
 ],
 "قطع الغيار": [
  "Pièces de rechange",
  "Spare parts"
 ],
 "حفظ الزيارة": [
  "Enregistrer la visite",
  "Save visit"
 ],
 "طباعة / PDF": [
  "Imprimer / PDF",
  "Print / PDF"
 ],
 "إرسال التقرير بالواتساب": [
  "Envoyer le rapport par WhatsApp",
  "Send report by WhatsApp"
 ],
 "مشاركة صورة التقرير": [
  "Partager l’image du rapport",
  "Share report image"
 ],
 "حذف": [
  "Supprimer",
  "Delete"
 ],
 "تم حفظ الزيارة": [
  "Visite enregistrée",
  "Visit saved"
 ],
 "حذف هذه الزيارة؟": [
  "Supprimer cette visite ?",
  "Delete this visit?"
 ],
 "أنظمة حقن الوقود ومضخات الضغط العالي": [
  "Systèmes d’injection et pompes haute pression",
  "Fuel injection systems and high-pressure pumps"
 ],
 "الزبون": [
  "Client",
  "Customer"
 ],
 "السيارة": [
  "Véhicule",
  "Vehicle"
 ],
 "اللوحة": [
  "Immatriculation",
  "Plate"
 ],
 "نظام الحقن": [
  "Système d’injection",
  "Injection system"
 ],
 "الدخول": [
  "Entrée",
  "Date in"
 ],
 "الخروج": [
  "Sortie",
  "Date out"
 ],
 "الشكوى": [
  "Réclamation",
  "Complaint"
 ],
 "الأضرار عند الاستقبال": [
  "Dommages à la réception",
  "Damage at reception"
 ],
 "هاتف / واتساب": [
  "Téléphone / WhatsApp",
  "Phone / WhatsApp"
 ],
 "البريد الإلكتروني": [
  "E-mail",
  "Email"
 ],
 "الموقع الإلكتروني": [
  "Site web",
  "Website"
 ],
 "العنوان": [
  "Adresse",
  "Address"
 ],
 "الاتجاهات": [
  "Itinéraire",
  "Directions"
 ],
 "رقم الوصل": [
  "N° du bon",
  "Receipt no."
 ],
 "توقيع الزبون": [
  "Signature du client",
  "Customer signature"
 ],
 "توقيع الورشة": [
  "Signature de l’atelier",
  "Workshop signature"
 ],
 "تقرير السيارة": [
  "Rapport du véhicule",
  "Vehicle report"
 ],
 "وصل استلام سيارة": [
  "Bon de réception du véhicule",
  "Vehicle reception receipt"
 ],
 "هذا تقرير سيارتكم بعد انتهاء الأشغال": [
  "Voici le rapport de votre véhicule après la fin des travaux",
  "Here is the report for your vehicle after completion of the work"
 ],
 "لقد استلمنا سيارتكم في الورشة، وهذا تقرير الاستلام": [
  "Nous avons reçu votre véhicule à l’atelier. Voici le rapport de réception",
  "We have received your vehicle at the workshop. Here is the reception report"
 ],
 "بيانات السيارة": [
  "Données du véhicule",
  "Vehicle details"
 ],
 "المحرك ونظام الحقن": [
  "Moteur et injection",
  "Engine and injection"
 ],
 "تفاصيل الزيارة": [
  "Détails de la visite",
  "Visit details"
 ],
 "السلام عليكم": [
  "Bonjour",
  "Hello"
 ],
 "،": [
  ",",
  ","
 ],
 "الخدوش والضربات عند الاستلام": [
  "Rayures et chocs à la réception",
  "Scratches and dents at reception"
 ],
 "لم تسجل أضرار": [
  "Aucun dommage enregistré",
  "No damage recorded"
 ],
 "شكرا لثقتكم.": [
  "Merci de votre confiance.",
  "Thank you for your trust."
 ],
 "للتواصل مع الورشة": [
  "Contacter l’atelier",
  "Contact the workshop"
 ],
 "حفظت الصورة في التنزيلات. أرسلها من الواتساب.": [
  "Image enregistrée dans les téléchargements. Envoyez-la depuis WhatsApp.",
  "Image saved to downloads. Send it from WhatsApp."
 ],
 "تعذرت مشاركة الصورة": [
  "Partage de l’image impossible",
  "Could not share the image"
 ],
 "الجيل": [
  "Génération",
  "Generation"
 ],
 "السنوات": [
  "Années",
  "Years"
 ],
 "السعة": [
  "Cylindrée",
  "Capacity"
 ],
 "رمز المحرك": [
  "Code moteur",
  "Engine code"
 ],
 "القوة": [
  "Puissance",
  "Power"
 ],
 "عدد الأسطوانات": [
  "Nombre de cylindres",
  "Cylinders"
 ],
 "مرجع البخاخ": [
  "Réf. injecteur",
  "Injector ref."
 ],
 "مرجع المضخة": [
  "Réf. pompe",
  "Pump ref."
 ],
 "المصدر": [
  "Source",
  "Source"
 ],
 "إضافة محرك": [
  "Ajouter un moteur",
  "Add engine"
 ],
 "مؤكد من مصدر موثوق": [
  "Confirmé par une source fiable",
  "Confirmed by a reliable source"
 ],
 "حفظ المحرك": [
  "Enregistrer le moteur",
  "Save engine"
 ],
 "إلغاء": [
  "Annuler",
  "Cancel"
 ],
 "إضافة قاعدة محركات الديزل": [
  "Ajouter la base des moteurs diesel",
  "Add the diesel engine database"
 ],
 "إضافة أمثلة Peugeot 207 (غير مؤكدة)": [
  "Ajouter les exemples Peugeot 207 (non vérifiés)",
  "Add Peugeot 207 examples (unverified)"
 ],
 "ابحث: الاسم، الرمز، السعة، النظام": [
  "Chercher : nom, code, cylindrée, système",
  "Search: name, code, capacity, system"
 ],
 "اكتب المصدر قبل تحديد المحرك كمؤكد": [
  "Écrivez la source avant de marquer le moteur comme vérifié",
  "Enter the source before marking the engine as verified"
 ],
 "تم حفظ المحرك": [
  "Moteur enregistré",
  "Engine saved"
 ],
 "انتظر تحميل البيانات": [
  "Attendez le chargement des données",
  "Wait for the data to load"
 ],
 "أضيف": [
  "Ajoutés :",
  "Added:"
 ],
 "الأمثلة موجودة": [
  "Les exemples existent déjà",
  "The examples already exist"
 ],
 "كل محركات القاعدة موجودة": [
  "Tous les moteurs de la base sont présents",
  "All database engines are already there"
 ],
 "ستتم إضافة": [
  "À ajouter :",
  "To be added:"
 ],
 "محرك (غير مؤكدة). متابعة؟": [
  "moteurs (non vérifiés). Continuer ?",
  "engines (unverified). Continue?"
 ],
 "محرك": [
  "moteurs",
  "engines"
 ],
 "الكل": [
  "Tous",
  "All"
 ],
 "سعة": [
  "Cylindrée",
  "Capacity"
 ],
 "سعة غير محددة": [
  "Cylindrée non précisée",
  "Capacity not specified"
 ],
 "مؤكد": [
  "Vérifié",
  "Verified"
 ],
 "غير مؤكد": [
  "Non vérifié",
  "Unverified"
 ],
 "تعديل": [
  "Modifier",
  "Edit"
 ],
 "لا توجد محركات": [
  "Aucun moteur",
  "No engines"
 ],
 "تعديل محرك": [
  "Modifier le moteur",
  "Edit engine"
 ],
 "حذف هذا المحرك؟": [
  "Supprimer ce moteur ?",
  "Delete this engine?"
 ],
 "مظهر الشاشة": [
  "Apparence",
  "Appearance"
 ],
 "العمال": [
  "Ouvriers",
  "Workers"
 ],
 "النسخ الاحتياطي": [
  "Sauvegarde",
  "Backup"
 ],
 "ملف واحد يضم الزبائن والسيارات والزيارات والمحركات. فيه بيانات خاصة، فلا ترفعه إلى GitHub.": [
  "Un seul fichier avec les clients, véhicules, visites et moteurs. Il contient des données privées : ne le mettez pas sur GitHub.",
  "One file with customers, vehicles, visits and engines. It contains private data, so do not upload it to GitHub."
 ],
 "تصدير نسخة": [
  "Exporter une copie",
  "Export backup"
 ],
 "استعادة": [
  "Restauration",
  "Restore"
 ],
 "تُضاف السجلات الناقصة فقط، ولا يُستبدل أي سجل موجود.": [
  "Seules les fiches manquantes sont ajoutées ; aucune fiche existante n’est remplacée.",
  "Only missing records are added; no existing record is replaced."
 ],
 "مدير": [
  "Responsable",
  "Manager"
 ],
 "عضو": [
  "Membre",
  "Member"
 ],
 "تسجيل الخروج": [
  "Se déconnecter",
  "Sign out"
 ],
 "انتظر تحميل كل البيانات": [
  "Attendez le chargement de toutes les données",
  "Wait for all data to load"
 ],
 "الملف تالف": [
  "Fichier endommagé",
  "The file is damaged"
 ],
 "الملف ليس نسخة احتياطية صالحة. لم يتغير شيء.": [
  "Ce fichier n’est pas une sauvegarde valide. Rien n’a changé.",
  "This is not a valid backup. Nothing changed."
 ],
 "كل السجلات موجودة": [
  "Toutes les fiches existent déjà",
  "All records already exist"
 ],
 "سجل. متابعة؟": [
  "fiches. Continuer ?",
  "records. Continue?"
 ],
 "تمت الإضافة": [
  "Ajout terminé",
  "Added"
 ],
 "إدارة العمال تحتاج إلى نشر قواعد Firebase الجديدة.": [
  "La gestion des ouvriers exige la publication des nouvelles règles Firebase.",
  "Worker management needs the new Firebase rules to be published."
 ],
 "طلب انضمام": [
  "Demande d’adhésion",
  "Join request"
 ],
 "قبول": [
  "Accepter",
  "Accept"
 ],
 "رفض": [
  "Refuser",
  "Reject"
 ],
 "عامل": [
  "Ouvrier",
  "Worker"
 ],
 "إزالة": [
  "Retirer",
  "Remove"
 ],
 "لإضافة عامل: أرسل له رابط التطبيق، فيدخل بحسابه ويرسل طلب انضمام يظهر هنا.": [
  "Pour ajouter un ouvrier : envoyez-lui le lien de l’application ; il se connecte et sa demande apparaît ici.",
  "To add a worker: send them the app link; they sign in and their join request appears here."
 ],
 "مشاركة رابط التطبيق": [
  "Partager le lien de l’application",
  "Share app link"
 ],
 "؟ سيرى كل بيانات الورشة.": [
  "? Cette personne verra toutes les données de l’atelier.",
  "? They will see all workshop data."
 ],
 "رفض هذا الطلب؟": [
  "Refuser cette demande ?",
  "Reject this request?"
 ],
 "إزالة هذا العامل؟ لن يصل إلى بيانات الورشة بعدها.": [
  "Retirer cet ouvrier ? Il n’aura plus accès aux données de l’atelier.",
  "Remove this worker? They will lose access to workshop data."
 ],
 "تم نسخ الرابط": [
  "Lien copié",
  "Link copied"
 ],
 "استقبال": [
  "Réception",
  "Intake"
 ],
 "الأرشيف": [
  "Archive",
  "Archive"
 ],
 "المحركات": [
  "Moteurs",
  "Engines"
 ],
 "اللغة": [
  "Langue",
  "Language"
 ],
 "اختصارات لوحة المفاتيح": [
  "Raccourcis clavier",
  "Keyboard shortcuts"
 ],
 "التنقل بين الصفحات": [
  "Changer de page",
  "Switch pages"
 ],
 "البحث": [
  "Rechercher",
  "Search"
 ],
 "حفظ": [
  "Enregistrer",
  "Save"
 ],
 "مضخة": [
  "Pompe",
  "Pump"
 ],
 "أو": [
  "ou",
  "or"
 ],
 "مضخة حقن إلكترونية": [
  "Pompe d’injection électronique",
  "Electronic injection pump"
 ],
 "حاقن مضخة": [
  "injecteur-pompe",
  "unit injector"
 ],
 "حقن مباشر بدون": [
  "Injection directe sans",
  "Direct injection without"
 ],
 "بخاخات بيزو": [
  "injecteurs piézo",
  "piezo injectors"
 ],
 "نسخ": [
  "versions",
  "versions"
 ],
 "في": [
  "en",
  "in"
 ],
 "حسب النسخة": [
  "selon la version",
  "depending on version"
 ],
 "منذ": [
  "depuis",
  "since"
 ],
 "غير محدد": [
  "Non précisé",
  "Unspecified"
 ],
 "تحديث جديد جاهز. أعد فتح التطبيق.": [
  "Mise à jour prête. Rouvrez l’application.",
  "Update ready. Reopen the app."
 ]
};
export const LANGS = { ar: "العربية", fr: "Français", en: "English" };
export let lang = "ar";
try { const saved = localStorage.getItem("uds_lang"); if (saved in LANGS) lang = saved; } catch {}
export const t = s => lang === "ar" ? s : DICT[s]?.[lang === "fr" ? 0 : 1] ?? s;
export function setLang(code) { try { localStorage.setItem("uds_lang", code); } catch {} location.reload(); }
// Stored catalogue values contain a few Arabic words. They are translated on screen only; saved data is untouched.
const DATA = ["والطرازات على مستوى العائلة من", "الطرازات على مستوى العائلة", "المورد حسب القوة", "ونظام الحقن من", "ملف رموز", "و", "مضخة حقن إلكترونية", "حقن مباشر بدون", "بخاخات بيزو", "حاقن مضخة", "حسب النسخة", "غير محدد", "مضخة", "نسخ", "منذ", "أو", "في"];
export const td = value => lang === "ar" ? String(value ?? "") : DATA.reduce((s, ar) => s.replace(new RegExp(`(?<![\\u0600-\\u06ff])${ar}(?![\\u0600-\\u06ff])`, "g"), t(ar)), String(value ?? ""));
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

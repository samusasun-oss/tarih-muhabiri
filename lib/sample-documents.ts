// lib/sample-documents.ts
// Öğretmenlerin tek tıkla yükleyebileceği hazır tarihî birincil kaynak belgeleri

export interface DocumentPreset {
  id: string;
  title: string;
  year: string;
  description: string;
  content: string;
}

export const SAMPLE_DOCUMENTS: DocumentPreset[] = [
  {
    id: "amasya-1919",
    title: "Amasya Genelgesi (22 Haziran 1919)",
    year: "1919",
    description: "Millî Mücadele'nin gerekçesi, amacı ve yönteminin ilan edildiği tarihî metinler.",
    content: `Belge 1: (Amasya Tamimi Maddeleri - 22 Haziran 1919)
"Vatanın bütünlüğü, milletin bağımsızlığı tehlikededir. İstanbul Hükûmeti üzerine aldığı sorumluluğun gereklerini yerine getirememektedir. Bu durum milletimizi yok olmuş gibi göstermektedir. Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır. Milletin durumunu göz önünde tutmak ve haklarını dile getirip bütün dünyaya duyurmak için her türlü denetim ve etkiden uzak millî bir heyetin varlığı şarttır. Anadolu'nun her bakımdan en güvenli yeri olan Sivas'ta millî bir kongrenin tez elden toplanması kararlaştırılmıştır."

Belge 2: (Mustafa Kemal Paşa'nın Anadolu Valilerine Şifreli Telgrafı - 23 Haziran 1919)
"Artık İstanbul Anadolu'ya hâkim değil, tâbi olmak zorundadır. Yalnızca milletin bağrından kopan feryatlara kulak veriniz. Vatanımızı düşman çizmelerinden temizlemek için aziz milletimizin sarsılmaz iradesine güvenimiz tamdır. Kongre için her sancaktan milletin güvenini kazanmış üçer delegenin derhal seçilerek gizlice yola çıkarılması gerekmektedir."`
  },
  {
    id: "erzurum-1919",
    title: "Erzurum Kongresi Kararları (7 Ağustos 1919)",
    year: "1919",
    description: "Millî sınırlar içinde vatanın bir bütün olduğu ve mandacılığın reddedildiği kongre.",
    content: `Belge 1: (Erzurum Kongresi Beyannamesi - 7 Ağustos 1919)
"Millî sınırlar içinde bulunan vatan parçaları bir bütündür; birbirinden ayrılamaz. Her türlü yabancı işgal ve müdahalesine karşı ve Osmanlı Hükûmeti'nin dağılması hâlinde, millet topyekûn kendini savunacak ve direnecektir. Vatanı korumaya ve istiklali elde etmeye İstanbul Hükûmeti muktedir olamadığı takdirde, bu gayeyi temin için geçici bir hükûmet kurulacaktır."

Belge 2: (Kongre Kararı Manda ve Temsil Maddeleri)
"Kuvâ-yı Milliyeyi tek kuvvet tanımak ve millî iradeyi hâkim kılmak esastır. Hristiyan unsurlara siyasî hâkimiyet ve sosyal dengemizi bozacak ayrıcalıklar verilemez. Manda ve himaye kabul olunamaz. Millî Meclis'in derhal toplanması ve hükûmet işlerinin Meclis denetiminde yürütülmesi için çalışılacaktır."`
  },
  {
    id: "sivas-1919",
    title: "Sivas Kongresi Kararları (11 Eylül 1919)",
    year: "1919",
    description: "Tüm cemiyetlerin Anadolu ve Rumeli Müdafaa-i Hukuk çatısı altında birleştiği kongre.",
    content: `Belge 1: (Sivas Kongresi Genel Kararları - 11 Eylül 1919)
"Millî sınırları içinde vatanın bütünlüğü ve bağımsızlığı hiçbir suretle zedelenemez. Anadolu ve Rumeli'deki bütün millî cemiyetler 'Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti' adı altında birleştirilmiştir. Heyet-i Temsiliye, bütün vatanı temsil eder. Milletimiz meşru haklarını ve istiklalini korumak için tek bir vücut halinde mücadele edecektir."

Belge 2: (Manda Tartışmalarına Karşı Alınan Kesin Karar Tutanağı)
"Devletimizin iç ve dış bağımsızlığı ile vatanımızın tamlığı saklı kalmak şartıyla, memleketimize karşı istila emeli beslemeyen herhangi bir devletin fenni, sınaî ve iktisadi yardımı memnuniyetle karşılanır; lakin herhangi bir yabancı devletin mandası veya himayesi kesinlikle reddedilmiştir. Ya istiklâl ya ölüm parolasından asla taviz verilemez."`
  },
  {
    id: "misak-i-milli-1920",
    title: "Misak-ı Millî Beyannamesi (28 Ocak 1920)",
    year: "1920",
    description: "Son Osmanlı Meclis-i Mebusanı tarafından kabul edilen ulusal ant.",
    content: `Belge 1: (Misak-ı Millî Kararları - 28 Ocak 1920)
"Osmanlı Devleti'nin Mondros Mütarekesi imzalandığı tarihte düşman ordularının işgali altında kalan Arap çoğunluğunun yaşadığı kısımların kaderi halkın serbestçe vereceği oya göre belirlenmelidir. Mütareke çizgisi içinde ve dışında din, ırk ve asıl bakımından birleşmiş Türk ve İslam çoğunluğunun yerleşmiş bulunduğu kısımların tamamı hiçbir suretle ayrılık kabul etmez bir bütündür."

Belge 2: (Kapitülasyonlar ve Boğazlar Maddesi)
"Milli ve iktisadi gelişmemizi temin etmek amacıyla tam bir serbestlik ve istiklale sahip bulunmamız hayatımızın ve bekamızın esasıdır. Bu sebeple siyasi, adli ve mali gelişmemize engel olan kapitülasyonlar kesinlikle kaldırılmalıdır. İstanbul ve Marmara Denizi'nin güvenliği her türlü tehlikeden uzak tutulmalıdır."`
  }
];

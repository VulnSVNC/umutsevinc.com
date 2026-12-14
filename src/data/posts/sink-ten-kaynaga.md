Yaygın kullanılan güvenlik araçlarında zafiyet ararken takip ettiğim yöntem, rastgele kod okumak değil, belirli bir sırayı izlemek. Bu yazıda o sırayı, kullandığım gerçek örnekler üzerinden anlatıyorum.

## Sink taksonomisi

İlk adım, hedef kod tabanında potansiyel olarak tehlikeli fonksiyon çağrılarını belirlemek. Bu tür çağrılar literatürde sink olarak adlandırılır ve her dilin kendine özgü bir sink ailesi var. C ve C++'ta bellek işleyen fonksiyonlar öne çıkar: strcpy, memcpy, sprintf, strncpy gibi sınır kontrolü dışarıdan sağlanan veya hatalı hesaplanan fonksiyonlar. Script dillerinde ise işletim sistemi komutu çalıştıran veya kod değerlendiren fonksiyonlar kritik hale gelir: eval, exec, child_process.exec, os.system. Bir araca bakarken ilk işim bu aileyi tespit edip kod tabanında nerede kullanıldığını çıkarmak.

## Tersten kod analizi

Bir sink tek başına zafiyet anlamına gelmez. Belirleyici olan, o sink'e ulaşan verinin kaynağı. Bu noktada sink'ten başlayıp geriye doğru gidiyorum: hangi değişken, hangi fonksiyon çağrıları üzerinden sink'e ulaşıyor, bu zincirde veri üzerinde herhangi bir doğrulama veya dönüştürme yapılıyor mu. Amaç, zincirin başında dışarıdan kontrol edilebilen bir veri olup olmadığını netleştirmek.

## Giriş yüzeyini keşfetme

Zincir dışarıdan gelen bir veriye ulaşıyorsa, sırada bu verinin programa nereden girdiğini belirlemek var. Komut satırı argümanı, ağ üzerinden gelen bir paket, bir dosya içeriği veya bir HTTP başlığı; her giriş noktasının saldırgan tarafından kontrol edilebilirlik derecesi farklı. Ağ üzerinden gelen ve saldırganın doğrudan şekillendirebildiği veri, önceliğimi belirleyen en kritik kategori.

## Parse sürecini analiz etme

Bundan sonraki adım, verinin sink'e ulaşana kadar nasıl ayrıştırıldığını incelemek. Gerçek zafiyetlerin büyük kısmı sink'in kendisinde değil, bu ayrıştırma adımındaki varsayım hatalarında ortaya çıkıyor: bir uzunluk hesabının negatif sonuç üretebileceğinin göz ardı edilmesi, bir escape işleminin belirli bir karakter dizisini kapsamaması, bir doğrulamanın yalnızca ilk eşleşmeyi kontrol edip sonrasını atlaması gibi. Parse mantığını satır satır okumak, bu yöntemin en çok zaman harcadığım ama en çok karşılık veren aşaması.

## Test etme süreci

Son adımda elimde artık somut bir hipotez var: belirli bir veri, belirli bir varsayım yüzünden, belirli bir sink'te beklenmedik bir davranışa yol açabilir. Bunu doğrulamak için sınır değerler, beklenmedik uzunluklar ve farklı veri tipleriyle test üretiyorum; bazen elle hazırlanmış girdilerle, bazen fuzzing ile. Buradaki amaç bir istismar kodu üretmek değil, kurduğum hipotezin doğru olup olmadığını göstermek.

## Yöntemin pratikte uygulanışı

Bu beş adım soyut kalmasın diye, yayımladığım ve yama almış birkaç kayıttan örnek vermek istiyorum.

THC-Hydra'da sink, HTTP yanıtlarını işleyen analyze_server_response() fonksiyonuydu. Tersten giderken, bir çerez değerinin bellek pozisyonu üzerinden yapılan bir çıkarma işleminin, belirli koşullarda negatif bir sonuç üretebildiğini gördüm. Parse aşamasında bu negatif değerin işaretsiz bir uzunluk parametresine dönüştüğünde devasa bir sayıya dönüştüğü ortaya çıktı, bu da bir tampon sınırlarının dışına yazma ile sonuçlanıyordu. Test adımında, art arda gelen iki HTTP yanıtıyla (biri fazladan boşluklu bir Set-Cookie, diğeri aynı çerezin normal güncellemesi) bu hipotezi doğruladım.

Fluxion'da sink, kabuk komutlarını çalıştıran eval çağrısıydı. Giriş yüzeyi, kablosuz ağ taraması sırasında elde edilen ağ adıydı; yani saldırganın tamamen kontrol edebildiği bir alandı. Parse aşamasında, tek tırnak karakterlerine uygulanan kaçış işleminin, kendisinden hemen önce gelen bir ters eğik çizgiyi hesaba katmadığını fark ettim. Bu, kaçış işleminden sonra ortaya çıkan dizinin kabuk tarafından farklı yorumlanmasına yol açıyor ve ağ adına yerleştirilen içeriğin komut olarak çalışmasına izin veriyordu.

sqlmap'te ise sink bir bellek bozulması değil, bir bilgi sızıntısıydı: yönlendirme isteklerini işleyen bileşen, kimlik bilgisi içeren başlıkları yeni hedefe de aktarıyordu. Giriş yüzeyi, aracın hedef olarak verdiği sunucunun döndürdüğü yönlendirme yanıtıydı. Parse aşamasında eksik olan şey, yönlendirmenin farklı bir originale gidip gitmediğinin kontrol edilmemesiydi.

Her üç örnekte de yöntem aynı: önce sink, sonra tersine doğru iz sürme, sonra giriş yüzeyinin netleştirilmesi, sonra parse varsayımlarının sorgulanması, sonra hipotezin test edilmesi. Araç değişiyor, dil değişiyor, ama bu sıra değişmiyor.

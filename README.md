# al7al — الحل

مساعد محلي بيشخص سبب التشتت ويديك خطة أسبوع على قده.

## التشغيل
تحتاج [Ollama](https://ollama.com) و .NET SDK 9 أو أحدث.

```
ollama create al7al -f Modelfile
dotnet run
```
وافتح http://localhost:5000

## المحتوى
- `Modelfile`: الموديل (qwen3:4b + تعليمات الحل).
- `Program.cs`: API بيوصل الواجهة بالموديل.
- `wwwroot/index.html`: تشخيص سريع بـ 10 أسئلة.
- `wwwroot/chat.html`: شات مع الموديل.

المحادثة بتفضل على جهازك ومش بتتحفظ. ده مش تشخيص طبي.

## الأفكار
مستوحاة من Indistractable وAtomic Habits وDeep Work وDigital Minimalism (بصياغتنا).

## الخطوات الجاية
1. تجربة على 5 أشخاص.
2. متابعة أسبوعية.
3. fine-tuning بمحادثات أصحابها موافقين.
4. إضافة Chrome توقف المواقع المشتتة.

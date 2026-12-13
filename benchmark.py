"""Run from the project directory after pulling both models. No real tickets."""
import sys, subprocess, json, time, statistics
samples = [
 ('billing','Kartımdan iki dəfə pul çıxılıb.'),
 ('billing','Can I get an invoice for May?'),
 ('billing','Когда вернут деньги за подписку?'),
 ('technical','Tətbiq açılan kimi bağlanır.'),
 ('technical','I cannot log in after resetting my password.'),
 ('technical','Сайт выдает ошибку 500.'),
 ('general','İş saatlarınız necədir?'),
 ('general','Where can I find your office?'),
 ('general','Как связаться с оператором?'),
 ('unknown','???'),('unknown','hmm'),('unknown','оно')
]
workflow=json.load(open('source.json'))
expr=next(n for n in workflow['nodes'] if n['name']=='Gemma 4')['parameters']['jsonBody']
body=json.loads(expr[3:-2].strip()[1:-1].replace("$('Request').first().json.original",'""'))
client="""let data=''; for await (const chunk of process.stdin)data+=chunk;
const r=await fetch('http://ollama:11434/api/chat',{method:'POST',body:data,headers:{'content-type':'application/json'},signal:AbortSignal.timeout(180000)});
console.log(await r.text());"""
for model in sys.argv[1:]:
    body['model']=model
    times=[]
    hits=0
    for expected,text in [samples[0]]+samples:
        body['messages'][1]['content']=text
        result=json.loads(subprocess.check_output(['docker','compose','exec','-T','n8n','node','--input-type=module','-e',client],input=json.dumps(body).encode(),timeout=200))
        if 'error' in result: raise RuntimeError(result['error'])
        try:
            answer=json.loads(result['message']['content'])
            label=answer['category'] if answer['confidence']>=0.7 else 'unknown'
        except (ValueError,KeyError,TypeError): label='invalid'
        if times: hits+=int(label==expected)
        times.append(result['total_duration']/1e9)
    print(model, 'hits',hits,'/',len(samples),'first request (s)',round(times[0],2),'warm median (s)',round(statistics.median(times[1:]),2))

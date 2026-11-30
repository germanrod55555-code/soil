(()=>{
const Core=(()=>{const module={exports:{}};const globalThis={};
'use strict';
const SoilCore = {
  features: ['moisture','temperature','humidity','rain','irrigation','radiation'],
  predict(row, model) {
    if(row.length!==6 || row.some((v,i)=>!Number.isFinite(v)||v<model.low[i]||v>model.high[i])) throw new Error('Проверьте диапазоны всех шести признаков.');
    const z=row.map((v,i)=>2*(v-model.low[i])/(model.high[i]-model.low[i])-1), w=model.weights;
    let result=w.b2[0];
    for(let j=0;j<12;j++) { let s=w.b1[j]; for(let i=0;i<6;i++)s+=z[i]*w.w1[i][j]; result+=Math.tanh(s)*w.w2[j]; }
    return result*model.output_scale+model.output_center;
  },
  parse(text,model){
    const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    if(lines[0]!==this.features.join(','))throw new Error('Неверный заголовок. Скачайте образец CSV с шестью столбцами.');
    if(lines.length<2)throw new Error('В файле нет записей.');
    if(lines.length>50001)throw new Error('В браузере допускается до 50 000 строк. Для больших файлов используйте программу Python из комплекта.');
    return lines.slice(1).map((line,i)=>{
      const cells=line.split(',');
      if(cells.length!==6||cells.some(v=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(v.trim())))throw new Error(`Строка ${i+2}: нужны шесть десятичных чисел с точкой.`);
      const row=cells.map(Number);try{return {row,prediction:this.predict(row,model)};}catch(e){throw new Error(`Строка ${i+2}: ${e.message}`);}
    });
  },
  csv(rows){return '\uFEFF'+this.features.concat('prediction').join(',')+'\r\n'+rows.map(r=>r.row.concat(r.prediction).join(',')).join('\r\n');}
};
if(typeof module!=='undefined')module.exports=SoilCore;

return SoilCore;})();
const model={"schema": 1, "features": ["moisture", "temperature", "humidity", "rain", "irrigation", "radiation"], "low": [8.0, 8.0, 25.0, 0.0, 0.0, 4.0], "high": [42.0, 38.0, 95.0, 25.0, 20.0, 28.0], "output_center": 25, "output_scale": 20, "weights": {"w1": [[-0.11044074742582626, 0.01488992657898421, -1.0092844853219853, 0.8630646132143722, -0.6656044155592559, -0.11899651790611142, 0.1272833959933312, 0.1828738659195564, -0.37181067360218323, -0.0736880233955414, 0.1403032593511972, 0.3927922866567969], [0.014252513330296705, 0.02289972386130496, -0.05009723629820167, 0.044913216495576266, 0.05963255713085667, 0.02174099848018763, 0.1309670598563845, -0.10776365636064077, 0.13824128272363592, -0.16958049958064786, 0.0719874233524303, -0.15801185124351677], [-0.1408439878176457, 0.15107219057781587, 0.051106797043616856, 0.016343523694816155, -0.1315763006926576, 0.027483658371949164, 0.05159786244492882, -0.021704099603013786, -0.007489839569380196, -0.04181434589135933, 0.00905713530369872, -0.029781949083676977], [-0.5407934454703542, -0.21142469765833088, -0.008208805888078152, 0.07073708228543424, 0.08069414314391993, 0.016618978605308574, -0.23727974253465556, -0.04831988630486385, -0.09567380952194998, -0.20239942978906852, 0.22802195536894998, 0.20616413230552266], [-0.23907223529705754, -0.6060687208571226, -0.0026350185175377573, 0.022929072678724776, 0.0887023935640329, -0.012083089004803775, -0.07486427721332228, 0.044953121435669666, -0.09034129332622699, 0.03448137473401947, -0.2528363753347099, 0.2169294713812352], [0.08764923964348802, 0.04035252833426678, -0.055618368583891145, 0.013609313998661218, 0.0484170529567825, -0.0023714549218854034, 0.05624524000181712, 0.02999291348325685, -0.11407636905303754, 0.015154800937432412, -0.02670910488130993, -0.08375830293035207]], "b1": [-0.26662498420879255, -0.31897160514221906, -0.3280039740971577, 0.37145669711801454, -0.23858707262468604, 0.02536989809713201, 0.2755628103135245, 0.08455088202312203, -0.090039243813027, 0.3043858561866378, 0.020034773175144675, 0.27828505203546455], "w2": [-0.21293984888245385, -0.209889925163911, -0.41463198217054686, 0.31065156144244166, -0.16339664107532234, -9.173540592765733e-05, -0.08217045843580821, -0.05127135078814197, -0.1137387946696817, -0.13483016007279683, 0.009190587816949194, 0.19821875190388388], "b2": [0.05030393797976783]}, "metadata": {"repeat": 0, "n": 128, "method": "randomized", "budget": 100, "validation_rmse": 0.7595357460398597, "synthetic_only": true}};
function number(v){if(!String(v).trim()||!Number.isFinite(Number(v)))throw Error('Введите конечное число.');return Number(v);}function integer(v,a,b){const n=number(v);if(!Number.isInteger(n)||n<a||n>b)throw Error('Нужно целое число от '+a+' до '+b+'.');return n;}
function compute(v){const x=Array.from({length:6},(_,i)=>number(v['x'+i])),answer=Core.predict(x,model),z=x.map((a,i)=>2*(a-model.low[i])/(model.high[i]-model.low[i])-1),w=model.weights,hidden=Array.from({length:12},(_,j)=>{const a=z.reduce((s,t,i)=>s+t*w.w1[i][j],w.b1[j]);return [j+1,a,Math.tanh(a),Math.tanh(a)*w.w2[j]];});return {metrics:{'Прогноз влажности':answer,'Входных признаков':6,'Скрытых нейронов':12},tables:[{title:'Нормализация входа',columns:['Признак','Значение','Нормализованное значение'],rows:x.map((a,i)=>[Core.features[i],a,z[i]])},{title:'Скрытый слой tanh',columns:['Нейрон','Взвешенная сумма','Активация','Вклад в выход'],rows:hidden}],note:'Использованы веса модели из проекта. Итог = (сумма вкладов + b2) × '+model.output_scale+' + '+model.output_center+'. Это прогноз модели, а не измерение датчика.'};}
const spec={"title": "Прямой проход нейросети", "description": "Шесть входных признаков проходят нормализацию и скрытый слой. Выход пересчитывается при каждом запуске по сохранённым весам модели.", "fields": [{"name": "x0", "label": "Влажность почвы · 8.0…42.0", "value": "25.0", "type": "number"}, {"name": "x1", "label": "Температура · 8.0…38.0", "value": "23.0", "type": "number"}, {"name": "x2", "label": "Влажность воздуха · 25.0…95.0", "value": "60.0", "type": "number"}, {"name": "x3", "label": "Осадки · 0.0…25.0", "value": "12.5", "type": "number"}, {"name": "x4", "label": "Полив · 0.0…20.0", "value": "10.0", "type": "number"}, {"name": "x5", "label": "Радиация · 4.0…28.0", "value": "16.0", "type": "number"}], "filename": "Результат — Прямой проход нейросети"};
if(typeof document==="undefined"){module.exports={compute,spec};return;}
const root=document.querySelector('[data-code-lab]');
if(root){
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const form=root.querySelector('form'),fields=root.querySelector('.cl-fields'),out=root.querySelector('.cl-output'),status=root.querySelector('.cl-status');let last=null;
 for(const f of spec.fields){const label=el('label',f.label),input=el(f.options?'select':f.type==='textarea'?'textarea':'input');input.name=f.name;input.id='cl-'+f.name;
  if(f.options)for(const [v,t] of f.options){const o=el('option',t);o.value=v;input.append(o);}else if(f.type!=='textarea'){input.type=f.type||'text';if(f.type==='number')input.step='any';}
  input.value=f.value; if(f.type==='textarea'){input.rows=7;input.spellcheck=false;label.className='cl-wide';}label.htmlFor=input.id;label.append(input);fields.append(label);
 }
 const fmt=v=>v===null?'—':typeof v==='number'?Number.isInteger(v)?String(v):Number(v.toPrecision(7)).toLocaleString('ru-RU',{maximumFractionDigits:7}):String(v);
 function draw(result){out.replaceChildren();const metrics=el('div',undefined,'cl-metrics');for(const [k,v] of Object.entries(result.metrics||{})){const n=el('div');n.append(el('span',k),el('strong',fmt(v)));metrics.append(n);}out.append(metrics);
  for(const t of result.tables||[]){out.append(el('h4',t.title));const wrap=el('div',undefined,'cl-scroll'),table=el('table'),head=el('thead'),hr=el('tr');for(const c of t.columns)hr.append(el('th',c));head.append(hr);table.append(head);const body=el('tbody');for(const row of t.rows.slice(0,300)){const tr=el('tr');for(const c of row)tr.append(el('td',fmt(c)));body.append(tr);}table.append(body);wrap.append(table);out.append(wrap);if(t.rows.length>300)out.append(el('p','Показаны первые 300 строк; полный результат доступен в JSON.'));}
  if(result.note)out.append(el('p',result.note,'cl-note'));
 }
 function run(){try{const values=Object.fromEntries(spec.fields.map(f=>[f.name,form.elements.namedItem(f.name).value]));last=compute(values);draw(last);status.textContent='Расчёт выполнен. Измените данные и запустите снова.';status.dataset.state='success';root.querySelector('[data-cl-download]').disabled=false;}catch(e){last=null;out.replaceChildren();status.textContent=e.message;status.dataset.state='error';root.querySelector('[data-cl-download]').disabled=true;}}
 form.addEventListener('submit',e=>{e.preventDefault();run();});root.querySelector('[data-cl-reset]').onclick=()=>{for(const f of spec.fields)form.elements.namedItem(f.name).value=f.value;run();};
 root.querySelector('[data-cl-download]').onclick=()=>{if(!last)return;const blob=new Blob([JSON.stringify(last,null,2)],{type:'text/plain;charset=utf-8'}),u=URL.createObjectURL(blob),a=el('a');a.href=u;a.download=spec.filename+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);};run();
}

})();
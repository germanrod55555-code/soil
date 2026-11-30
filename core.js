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

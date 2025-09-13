function id(){ return Math.random().toString(36).slice(2); }
export function memoryStore(){
  const tx=[]; const budgets=[];
  return {
    transactions: {
      async list({from,to}){
        let items = tx.slice();
        if(from) items = items.filter(i=>i.occurred_at >= from);
        if(to) items = items.filter(i=>i.occurred_at <= to);
        return items.sort((a,b)=> b.occurred_at.localeCompare(a.occurred_at));
      },
      async create(body){
        const req = ["type","amount","currency","occurred_at"];
        for(const k of req){ if(body[k]==null || body[k]==="") throw new Error(`Missing ${k}`); }
        const item = { id: id(), ...body };
        tx.push(item);
        return item;
      }
    },
    budgets: {
      async list({month}){ if(!month) return budgets; return budgets.filter(b=>b.month===month); },
      async upsert({month, items}){
        if(!month) throw new Error("month is required");
        for(let i=budgets.length-1;i>=0;i--){ if(budgets[i].month===month) budgets.splice(i,1); }
        for(const it of (items||[])){ budgets.push({ id:id(), month, ...it }); }
        return { month, items: budgets.filter(b=>b.month===month) };
      }
    }
  };
}
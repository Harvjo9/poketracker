// Source values: PokéAPI height in decimetres and weight in hectograms.
const rounded=(n,d=1)=>Number(n.toFixed(d));
export function measureValues(metric,{alpha=false,gmax=false}={}){
 const h=metric?.height,w=metric?.weight;
 const knownHeight=Number.isFinite(h)&&h>0,knownWeight=Number.isFinite(w)&&w>0&&!gmax;
 const inches=knownHeight?Math.round(h/10*100/2.54):0;
 return {height:knownHeight?Math.floor(inches/12)+"′ "+inches%12+"″"+(gmax?'+':''):'Not listed',heightMetric:knownHeight?rounded(h/10)+' m'+(gmax?'+':''):'',weight:knownWeight?rounded(w/10*2.2046226218)+' lb':'Not listed',weightMetric:knownWeight?rounded(w/10)+' kg':'',note:alpha?'Standard form reference · individual Alpha size varies':gmax?'Gigantamax height reference · weight not specified':'Typical Pokédex measurements'};
}

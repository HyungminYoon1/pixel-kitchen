// The only persistence adapter. Fixed key, schema-validated settings only.
import {parsePresets,validatePresets,addPreset,removePreset,MAX_PRESET_BYTES} from "./recipe.js";
export const PRESET_KEY="pixel-kitchen-presets-v1";
export function presetStore(getStorage=()=>globalThis.localStorage) {
  function access(action) {
    try{return action(getStorage());}catch(error){
      if(error instanceof RangeError||error instanceof TypeError||error instanceof SyntaxError)throw error;
      throw new Error("기기 저장을 사용할 수 없습니다.", {cause:error});
    }
  }
  const read=()=>access(storage=>{const text=storage.getItem(PRESET_KEY);return text===null?{version:1,presets:[]}:parsePresets(text);});
  const write=state=>access(storage=>{
    const valid=validatePresets(state),text=JSON.stringify(valid);
    if(new TextEncoder().encode(text).length>MAX_PRESET_BYTES)throw new RangeError("프리셋 저장 한도를 초과했습니다.");
    storage.setItem(PRESET_KEY,text);
    if(storage.getItem(PRESET_KEY)!==text)throw new Error("프리셋 저장을 확인할 수 없습니다.");
    return valid;
  });
  function saveWithSlot(recipe) {
    const previous=read();
    const state=write(addPreset(previous,recipe));
    const added=state.presets.find(entry=>!previous.presets.some(old=>old.slot===entry.slot));
    return {state,slot:added.slot};
  }
  return {
    read,
    saveWithSlot,
    save:recipe=>saveWithSlot(recipe).state,
    remove(slot,shown){
      const latest=read();
      if(shown && JSON.stringify(shown)!==JSON.stringify(latest))
        throw new RangeError("저장 목록이 변경되어 삭제하지 않았습니다. 프리셋을 다시 확인하세요.");
      return write(removePreset(latest,slot));
    },
    erase:()=>access(storage=>{
      storage.removeItem(PRESET_KEY);
      if(storage.getItem(PRESET_KEY)!==null)throw new Error("프리셋 삭제를 확인할 수 없습니다.");
      return {version:1,presets:[]};
    })
  };
}

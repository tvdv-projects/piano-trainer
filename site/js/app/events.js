// Minimale gebeurtenissen tussen features, zodat ze elkaar niet direct hoeven te kennen.
export function createEvents() {
  const subs = {};
  return {
    on(name, fn) { (subs[name] ||= []).push(fn); },
    emit(name, arg) { (subs[name] || []).forEach(fn => fn(arg)); }
  };
}

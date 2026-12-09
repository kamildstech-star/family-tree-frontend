export interface AuditEvent { id:string; eventType:string;targetType:string;targetId:string;actorName?:string|null;summary?:Record<string,unknown>;createdAt:string }
const readable:Record<string,string> = {
  'person.created':'Member added','person.updated':'Profile updated','person.archived':'Member archived','person.restored':'Member restored',
  'parent.linked':'Parent linked','parent.replaced':'Parent link replaced','parent.unlinked':'Parent link removed',
  'partnership.created':'Partnership added','partnership.updated':'Partnership updated','partnership.unlinked':'Partnership removed',
  'elder.saved':'Featured elder updated','elder.reordered':'Featured elders reordered',
  'account.created':'Account created','account.updated':'Account permissions changed','settings.updated':'Family settings updated',
}
export function eventName(type:string) { return readable[type] || type.replace(/[._-]+/g,' ').replace(/^./u,c=>c.toUpperCase()) }
export function timeLabel(iso:string,tz?:string) { const date=new Date(iso); if(Number.isNaN(date.valueOf()))return 'Unknown'; try{return new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:tz || 'UTC'}).format(date)}catch{return date.toISOString()} }

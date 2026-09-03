import React from 'react';
import { Briefcase, Heart, Users, Activity } from 'lucide-react';

export function JTBDPanel({ jtbd }: { jtbd: Array<Record<string, any>> }) {
  if (!jtbd || jtbd.length === 0) return null;

  const functional = jtbd.filter(j => j.type === 'functional');
  const emotional = jtbd.filter(j => j.type === 'emotional');
  const social = jtbd.filter(j => j.type === 'social');

  const JobCard = ({ job, color, Icon }: { job: any, color: string, Icon: React.ElementType }) => {
    let priorityStr = "Medium Priority";
    let priorityColor = "bg-amber-100 text-amber-700";
    if (job.importance >= 8) {
      priorityStr = "High Priority";
      priorityColor = "bg-red-100 text-red-700";
    } else if (job.importance <= 4) {
      priorityStr = "Low Priority";
      priorityColor = "bg-gray-100 text-gray-700";
    }

    return (
      <div className={`p-4 rounded-xl border ${color} bg-white shadow-sm hover:shadow-md transition-shadow relative`}>
        <div className="flex items-start gap-3 mb-2">
          <div className={`p-2 rounded-lg bg-gray-50 text-gray-700`}><Icon className="w-4 h-4" /></div>
          <div className="flex-1">
             <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${priorityColor} mb-2 inline-block`}>{priorityStr}</span>
             <p className="text-sm font-medium text-gray-900 leading-snug">{job.statement || job.job}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Briefcase className="w-5 h-5 text-indigo-600" /> Jobs To Be Done (JTBD)
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div>
          <h4 className="text-sm font-bold text-blue-700 uppercase tracking-wider mb-4 flex items-center gap-2">
             <Activity className="w-4 h-4" /> Functional
          </h4>
          <div className="space-y-4">
            {functional.map((j, i) => <JobCard key={i} job={j} color="border-blue-200" Icon={Activity} />)}
            {functional.length === 0 && <p className="text-sm text-gray-500 italic">No functional jobs.</p>}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-purple-700 uppercase tracking-wider mb-4 flex items-center gap-2">
             <Heart className="w-4 h-4" /> Emotional
          </h4>
          <div className="space-y-4">
            {emotional.map((j, i) => <JobCard key={i} job={j} color="border-purple-200" Icon={Heart} />)}
            {emotional.length === 0 && <p className="text-sm text-gray-500 italic">No emotional jobs.</p>}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-emerald-700 uppercase tracking-wider mb-4 flex items-center gap-2">
             <Users className="w-4 h-4" /> Social
          </h4>
          <div className="space-y-4">
            {social.map((j, i) => <JobCard key={i} job={j} color="border-emerald-200" Icon={Users} />)}
            {social.length === 0 && <p className="text-sm text-gray-500 italic">No social jobs.</p>}
          </div>
        </div>

      </div>
    </div>
  );
}

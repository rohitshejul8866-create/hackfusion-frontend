import { api } from './api-client.js';

export async function loadDashboard() {
  const user = await api('/users/me');
  const [team] = await api('/teams/me');
  if (!team) return { user, team: null };

  const status = Array.isArray(team.registrations) ? team.registrations[0] : team.registrations;
  const dashboard = {
    teamId: team.id,
    teamName: team.name,
    teamSize: team.team_members.length,
    city: team.city || '',
    college: team.college || '',
    verificationStatus: status?.status?.toUpperCase() || 'PENDING',
    submission: Array.isArray(team.submissions) ? team.submissions[0] : team.submissions,
  };
  for (const member of team.team_members) {
    const prefix = ['lead', 'm1', 'm2', 'm3'][member.position - 1];
    if (!prefix) continue;
    dashboard[prefix + 'Id'] = member.id;
    dashboard[prefix + 'Name'] = member.name;
    dashboard[prefix + 'Email'] = member.position === 1 ? user.email : member.email || '';
    dashboard[prefix + 'Mobile'] = member.phone || '';
  }
  return { user, team: dashboard };
}

export function updateTeam(team, section, memberPrefixes) {
  const prefix = memberPrefixes[section];
  const body = section === 'teamInfo'
    ? { college: team.college.trim() || null, city: team.city.trim() || null }
    : {
      member: {
        id: team[prefix + 'Id'],
        name: team[prefix + 'Name'],
        phone: team[prefix + 'Mobile']?.trim() || null,
        ...(prefix !== 'lead' && { email: team[prefix + 'Email']?.trim() || null }),
      }
    };
  return api('/teams/' + team.teamId, { method: 'PATCH', body });
}

import { useState, useEffect } from 'react';
import { getLoggedInUser } from '../services/dataService';
import { fetchInternMentor } from '../services/userService';
import { 
  Users, 
  Mail, 
  Briefcase 
} from 'lucide-react';

const MyMentor = () => {
  const [allAssignments, setAllAssignments] = useState([]);
  const [allMentors, setAllMentors] = useState([]);
  const [loading, setLoading] = useState(true);

  const loggedInUser = getLoggedInUser() || {};
  const currentInternId = loggedInUser.id || loggedInUser._id;
  const currentInternEmail = loggedInUser.email || '';

  const fetchData = async () => {
    try {
      setLoading(true);
      const mentorRes = await fetchInternMentor();
      const mentorData = mentorRes.data?.mentor ? [mentorRes.data.mentor] : [];
      const assignmentData = mentorRes.data?.assignment ? [mentorRes.data.assignment] : [];
      setAllMentors(mentorData);
      setAllAssignments(assignmentData);
    } catch (error) {
      console.error('Failed to load mentor details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentInternId]);

  // Find assignment
  const internAssignment = allAssignments.find((a) => {
    const aInternId = a.internId?._id || a.internId || a.intern;
    const aInternEmail = a.internEmail || a.internId?.email || '';
    return String(aInternId) === String(currentInternId) || 
           aInternEmail.toLowerCase() === currentInternEmail.toLowerCase();
  });

  // Find mentor
  const myMentor = internAssignment
    ? allMentors.find((m) => {
        const mentorIdVal = m._id || m.id;
        const aMentorId = internAssignment.mentorId?._id || internAssignment.mentorId || internAssignment.mentor;
        return String(mentorIdVal) === String(aMentorId);
      })
    : null;

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading mentor details...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">My Mentor</h1>
          <p className="dashboard-subtitle">Connect with your assigned project supervisor</p>
        </div>
      </header>

      <div style={{ maxWidth: '480px', margin: '20px auto 0 auto' }}>
        <section className="mentor-card-section">
          {myMentor ? (
            <div className="mentor-profile-card" style={{ padding: '32px 24px' }}>
              <div className="mentor-profile-header">
                <div className="mentor-avatar-large">{myMentor.name.charAt(0)}</div>
                <h3 className="mentor-name">{myMentor.name}</h3>
                <p className="mentor-dept">{myMentor.department || 'Technology'}</p>
              </div>
              <div className="mentor-details" style={{ margin: '24px 0' }}>
                <div className="mentor-detail-item">
                  <Mail size={18} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{myMentor.email}</span>
                </div>
                <div className="mentor-detail-item">
                  <Briefcase size={18} />
                  <span>{myMentor.department || 'Technology'}</span>
                </div>
              </div>
              <a className="contact-mentor-btn" style={{ width: '100%' }} href={`mailto:${myMentor.email}`}>Message Mentor</a>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <Users className="empty-state-icon" size={42} />
              <p className="empty-state-text">No mentor assigned yet. Please contact your administrator.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default MyMentor;

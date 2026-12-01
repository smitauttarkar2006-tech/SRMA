import { useState } from 'react'
import Icon from './Icon.jsx'

const NOTICE_TYPES = ['Announcement', 'Exam', 'Event']

function NotificationCenter({ notifications, setNotifications }) {
  const [type, setType] = useState('Announcement')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const unreadCount = notifications.filter((notification) => !notification.read).length

  function publish(event) {
    event.preventDefault()
    if (!title.trim() || !message.trim()) {
      setError('Enter a title and message before publishing.')
      return
    }
    setNotifications((current) => [{
      id: `notice-${Date.now()}`,
      type,
      title: title.trim(),
      message: message.trim(),
      date: new Date().toISOString(),
      read: false,
    }, ...current])
    setTitle('')
    setMessage('')
    setError('')
  }

  function toggleRead(notification) {
    setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, read: !item.read } : item))
  }

  function removeNotification(notification) {
    if (!window.confirm(`Delete "${notification.title}"?`)) return
    setNotifications((current) => current.filter((item) => item.id !== notification.id))
  }

  const dateLabel = (date) => new Date(date).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })

  return (
    <div className="page-content module-page">
      <section className="module-heading"><div><p className="eyebrow">CAMPUS TOOLS</p><h1>Notifications</h1><p className="welcome-subtitle">Share announcements, exam schedules, and campus events.</p></div><span className="notification-count"><Icon name="bell" size={16} /> {unreadCount} unread</span></section>
      <section className="module-layout notification-layout">
        <article className="panel module-panel">
          <div className="module-panel-heading"><div><h2>Publish a notification</h2><p>Registration confirmations are added automatically.</p></div></div>
          <form className="module-form" onSubmit={publish}>
            <label>Notification type<select value={type} onChange={(event) => setType(event.target.value)}>{NOTICE_TYPES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Midterm examination schedule" required /></label>
            <label>Message<textarea rows="4" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write the details for students..." required /></label>
            {error && <p className="module-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary"><Icon name="bell" size={16} /> Publish notification</button>
          </form>
        </article>
        <article className="panel module-panel notification-feed">
          <div className="module-panel-heading"><div><h2>Notification feed</h2><p>Registration confirmations and campus updates.</p></div></div>
          {notifications.length ? <div className="notification-list">
            {notifications.map((notification) => <article className={`notification-item ${notification.read ? 'is-read' : ''}`} key={notification.id}>
              <span className={`notice-icon ${notification.type.toLowerCase()}`}><Icon name={notification.type === 'Registration' ? 'users' : notification.type === 'Exam' ? 'grades' : notification.type === 'Event' ? 'calendar' : 'bell'} size={17} /></span>
              <div className="notice-content"><div className="notice-topline"><span className={`notice-type ${notification.type.toLowerCase()}`}>{notification.type}</span><time>{dateLabel(notification.date)}</time></div><h3>{notification.title}</h3><p>{notification.message}</p><div className="notice-actions"><button type="button" className="text-button" onClick={() => toggleRead(notification)}>{notification.read ? 'Mark unread' : 'Mark as read'}</button><button type="button" className="text-button text-danger" onClick={() => removeNotification(notification)}>Delete</button></div></div>
            </article>)}
          </div> : <div className="module-empty"><Icon name="bell" size={23} /><strong>No notifications yet</strong><span>Publish an update or register a student to start the feed.</span></div>}
        </article>
      </section>
    </div>
  )
}

export default NotificationCenter

// If one page has an error, only that page shows this message. The rest of the app keeps working.
import { Component } from 'react'
import { exportAll, saveFile } from '../lib/store.js'
export default class Safe extends Component {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch(e) { console.error('Page error:', e) }
  componentDidUpdate(p) { if (this.state.bad && p.at !== this.props.at) this.setState({ bad: false }) }
  render() {
    if (!this.state.bad) return this.props.children
    return <div role="alert" className="card mx-auto my-8 max-w-xl"><h1 className="m-0 text-2xl">This page had a problem</h1><p>Your progress is safe. Try again, or go back to the dashboard. If it happens again, end the test that is open.</p><div className="flex flex-wrap gap-2.5"><button className="btn btn-p" onClick={() => this.setState({ bad: false })}>Try again</button><button className="btn" onClick={() => { location.hash = '#/'; location.reload() }}>Dashboard</button><button className="btn" onClick={() => { try { localStorage.removeItem('aa-live') } catch { /* blocked */ } location.hash = '#/'; location.reload() }}>End the open test</button><button className="btn" onClick={() => saveFile('aptitude-arena-backup.json', exportAll())}>Download a backup</button></div></div>
  }
}

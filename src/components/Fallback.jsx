import { Component } from 'react'

export const canPaint = () => { try { return !new URLSearchParams(location.search).has('flat') && !!document.createElement('canvas').getContext('webgl2') } catch { return false } }

// If a 3D scene cannot run, a finished painting takes its place.
export default class Fallback extends Component {
  state = { failed: !canPaint() }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e) { console.error(e); this.props.onFlat() }
  componentDidMount() { if (this.state.failed) this.props.onFlat() }
  render() { return this.state.failed || this.props.flat ? this.props.plain : this.props.children }
}

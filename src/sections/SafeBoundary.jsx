import { Component } from 'react';

// Decorative layers (like the WebGL particles) must never be able to take the whole page down.
// If one fails to load or crash, it is simply skipped and the site keeps working.
export default class SafeBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.warn('Optional layer disabled:', error); }
  render() { return this.state.failed ? null : this.props.children; }
}

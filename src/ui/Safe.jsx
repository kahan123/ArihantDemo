import { Component } from 'react';

/** If a page breaks, the rest of the shop keeps working. */
export default class Safe extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return <main className="page"><div className="empty"><h2>This page hit a pothole</h2><p>Your cart is safe. Loading it again usually helps.</p><button type="button" className="btn" onClick={() => window.location.reload()}>Load again</button></div></main>;
  }
}

import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { FAMILIES } from '../lib/catalog.js';

export const PORTFOLIO = 'https://kahan-sanghani.me';

export default function Footer() {
  return (
    <footer className="foot">
      <section className="maker" aria-label="Developer">
        <img src="/img/maker.webp" alt="Kahan Sanghani" width="120" height="120" loading="lazy" />
        <div>
          <h2>Designed and built by Kahan Sanghani</h2>
          <p>Full stack developer from Rajkot, India. The car is modelled in Blender, taken apart with GSAP, and sold with React, Express and PostgreSQL.</p>
          <p className="row">
            <a className="btn" href={PORTFOLIO} target="_blank" rel="noreferrer">See my portfolio<ArrowUpRight size={17} /></a>
            <a className="btn ghost" href="https://github.com/kahan123/ArihantDemo" target="_blank" rel="noreferrer"><Github size={17} />Code</a>
            <a className="btn ghost" href="https://www.linkedin.com/in/kahan-sanghani-974388363/" target="_blank" rel="noreferrer"><Linkedin size={17} />LinkedIn</a>
            <a className="btn ghost" href="mailto:krishsangghani@gmail.com"><Mail size={17} />Email</a>
          </p>
        </div>
      </section>
      <div className="foot-links">
        <div><Link to="/" className="brand"><img src="/img/logo.webp" alt="" width="60" height="59" /><span>Arihant<small>Auto Mobiles</small></span></Link><p>A demo store. Prices come from an older list, nothing is charged and nothing is shipped.</p></div>
        <nav aria-label="Parts"><b>Parts</b>{FAMILIES.map((f) => <Link key={f.slug} to={`/${f.slug}`}>{f.title}</Link>)}</nav>
        <nav aria-label="Shop"><b>Shop</b><Link to="/shop">All kinds</Link><Link to="/measure">Find your size</Link><Link to="/cart">Cart</Link><Link to="/wishlist">Wish list</Link></nav>
        <nav aria-label="Company"><b>Company</b><Link to="/services">Services</Link><Link to="/about">About</Link><Link to="/login">Sign in</Link></nav>
      </div>
      <p className="foot-end">Arihant Auto Mobiles. Built by <a href={PORTFOLIO} target="_blank" rel="noreferrer">Kahan Sanghani</a>.</p>
    </footer>
  );
}

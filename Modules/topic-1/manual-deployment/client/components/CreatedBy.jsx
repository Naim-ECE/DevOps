'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';

const GITHUB = 'https://github.com/Naim-ECE';
const EMAIL = 'naimur2210026@gmail.com';
const STACK = [
  ['Languages', ['C', 'C++', 'Python', 'Java', 'JavaScript', 'TypeScript', 'MATLAB', 'Verilog HDL', '8086 Assembly']],
  ['Frontend', ['HTML', 'CSS', 'Bootstrap', 'Tailwind CSS', 'React', 'Redux', 'Next.js', 'React Native', 'Expo']],
  ['Backend', ['Node.js', 'Express', 'Socket.io', 'Firebase']],
  ['Databases', ['MySQL', 'MongoDB', 'PostgreSQL']],
  ['Tools', ['Git', 'GitHub', 'VS Code', 'WebStorm', 'AutoCAD', 'Photoshop', 'Premiere Pro']],
];
const BUILT_WITH = ['Next.js', 'Express', 'Socket.io', 'Neon Postgres', 'Framer Motion'];

export default function CreatedBy() {
  const [imgOk, setImgOk] = useState(true);
  return (
    <motion.div className="glass creator" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: .8, ease: [.2, .8, .2, 1] }}>
      <div className="avatar"><div>
        {imgOk
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={`${GITHUB}.png`} alt="Naim-ECE on GitHub" onError={() => setImgOk(false)} />
          : 'N'}
      </div></div>
      <div>
        <h3 className="chrome">Md. Naimur Rahman Naim</h3>
        <p className="meta">
          ECE student at Rajshahi University of Engineering &amp; Technology (RUET), working across software development,
          microprocessor and assembly programming, and Verilog HDL. Currently working on DevOps and learning Linux.
        </p>
        <div className="row">
          <a className="btn sm" href={GITHUB} target="_blank" rel="noreferrer">GitHub · Naim-ECE</a>
          <a className="btn sm ghost" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        <div className="stack">
          {STACK.map(([title, items]) => (
            <div key={title}>
              <h4>{title}</h4>
              <div className="pills">{items.map((t) => <span className="pill" key={t}>{t}</span>)}</div>
            </div>
          ))}
          <div>
            <h4>Solo Squad is built with</h4>
            <div className="pills">{BUILT_WITH.map((t) => <span className="pill" key={t}>{t}</span>)}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

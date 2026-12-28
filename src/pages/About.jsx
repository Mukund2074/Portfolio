import React from 'react';
// import cv from '../../src/MukundHadiya.pdf';

function About({ aboutRef }) {
  // const downloadFile = () => {
  //   const fileName = 'MukundHadiya_Resume.pdf';
  //   const filePath = cv;
  //   const link = document.createElement('a');
  //   link.href = filePath;
  //   link.download = fileName;
  //   link.click();
  // };

  return (
    <div ref={aboutRef}>
      <section className="section pt-0 grid-bg" id="about">
        <div className="container text-center">
          <div className="about">
            <div className="about-img-holder App-link" style={{ height: '500px', overflow: 'hidden' }}>
              <img src="assets/imgs/1670339891625.jpg" className="about-img" style={{ padding: '50px' }} alt="Mukund Hadiya" />
            </div>
            <div className="about-caption">
              <p className="section-subtitle">Who Am I ?</p>
              <h2 className="section-title mb-3">About Me</h2>
              <p style={{ fontFamily: 'Baloo Paaji' }}>
                I'm Mukund Hadiya, a <strong style={{ color: 'purple', fontWeight: 'bold' }}>Project Manager</strong> and <strong style={{ color: 'purple', fontWeight: 'bold' }}>Full Stack Engineer</strong> at Xmatiq Technologies with <strong style={{ color: 'purple', fontWeight: 'bold' }}>3+ years</strong> of experience. I lead the work and still build it: from the first requirement to the release running in production.
              </p>
              <p style={{ fontFamily: 'Baloo Paaji' }}>
                I build booking and business platforms end to end with <strong style={{ color: 'purple', fontWeight: 'bold' }}>React</strong>, <strong style={{ color: 'purple', fontWeight: 'bold' }}>TypeScript</strong>, <strong style={{ color: 'purple', fontWeight: 'bold' }}>Node.js</strong>, <strong style={{ color: 'purple', fontWeight: 'bold' }}>Fastify</strong>, <strong style={{ color: 'purple', fontWeight: 'bold' }}>Python</strong> and <strong style={{ color: 'purple', fontWeight: 'bold' }}>PostgreSQL</strong>, including <strong style={{ color: 'purple', fontWeight: 'bold' }}>online payments</strong>, <strong style={{ color: 'purple', fontWeight: 'bold' }}>card terminals on Raspberry Pi</strong>, <strong style={{ color: 'purple', fontWeight: 'bold' }}>webhooks</strong> and third-party integrations, shipped through <strong style={{ color: 'purple', fontWeight: 'bold' }}>CI/CD</strong>, <strong style={{ color: 'purple', fontWeight: 'bold' }}>Docker</strong> and <strong style={{ color: 'purple', fontWeight: 'bold' }}>Kubernetes</strong>.
              </p>
              <p style={{ fontFamily: 'Baloo Paaji' }}>
                Curiosity takes me further than the job does: native desktop apps in <strong style={{ color: 'purple', fontWeight: 'bold' }}>Rust</strong>, a 3D panda rigged in <strong style={{ color: 'purple', fontWeight: 'bold' }}>Blender</strong>, an interactive guitar in <strong style={{ color: 'purple', fontWeight: 'bold' }}>Three.js</strong> and a live booking system for a gaming lounge. I teach myself what a problem needs, then ship it.
              </p>
              <p style={{ fontFamily: 'Baloo Paaji' }}>
                Have something ambitious in mind? Let's talk.
              </p>
              {/* <button className="btn-rounded btn btn-outline-primary mt-4 " onClick={downloadFile}>Download CV</button> */}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;

import { meta, shopify, starbucks, tesla } from "../assets/images";
import {
    car,
    contact,
    css,
    estate,
    express,
    git,
    github,
    html,
    javascript,
    linkedin,
    mongodb,
    motion,
    mui,
    nextjs,
    nodejs,
    pricewise,
    react,
    redux,
    sass,
    snapgram,
    summiz,
    tailwindcss,
    threads,
    typescript
} from "../assets/icons";

export const skills = [
    {
        imageUrl: react,
        name: "React",
        type: "Frontend",
    },
    {
        imageUrl: nodejs,
        name: "Node.js",
        type: "Backend",
    },
    {
        imageUrl: mongodb,
        name: "MongoDB",
        type: "Database",
    },
    {
        imageUrl: html,
        name: "HTML",
        type: "Frontend",
    },
    {
        imageUrl: css,
        name: "CSS",
        type: "Frontend",
    },
    {
        imageUrl: javascript,
        name: "JavaScript",
        type: "Frontend",
    },
    {
        imageUrl: typescript,
        name: "TypeScript",
        type: "Frontend",
    },
    {
        imageUrl: tailwindcss,
        name: "Tailwind CSS",
        type: "Frontend",
    },
    {
        imageUrl: git,
        name: "Git",
        type: "Version Control",
    },
    {
        imageUrl: github,
        name: "GitHub",
        type: "Version Control",
    }
];

export const experiences = [
    {
        title: "Head of Innovation",
        company_name: "NCS China – Singtel Company",
        icon: starbucks, // Placeholder icon
        iconBg: "#accbe1",
        date: "3/2021 - 6/2024",
        points: [
            "Innovation Leadership: Directed initiatives in Deep Learning, Data Analytics, GenAI, Digital Twin, Blockchain, and Robotics with P&L responsibility.",
            "Revenue Growth: Founded an Innovation Center, generating multimillion-dollar opportunities across the Greater Bay Area.",
            "Strategic Partnerships: Established partnerships in blockchain, fintech, smart manufacturing, and 5G.",
            "Key Projects: Led AliCloud Data Platform, Digital Human Platform, and Blockchain Finance Solutions in Brunei.",
        ],
    },
    {
        title: "Senior Managing Consultant",
        company_name: "IBM Hong Kong, GBS",
        icon: tesla, // Placeholder icon
        iconBg: "#fbc3bc",
        date: "3/2019 - 3/2021",
        points: [
            "Practice Building: Established Blockchain, Robotic Automation, and Cognitive Strategy practice.",
            "Go-to-Market Strategy: Developed strategies in Real Estate, reclaiming key accounts and achieving 2M USD revenue.",
            "Smart City Leadership: Led Smart City and Smart Building projects for Real Estate and Industrial sectors.",
        ],
    },
    {
        title: "Chief Product Manager",
        company_name: "A Startup company (HKSTP Incubated)",
        icon: shopify, // Placeholder icon
        iconBg: "#b7e4c7",
        date: "3/2018 - 3/2019",
        points: [
            "Venture Pitching & Growth: Secured $2M in funding and driving company valuation to over $50M.",
            "Innovation Management: Spearheaded development of AI, IoT, and Blockchain projects.",
            "Technical Team Building: Built and led cross-functional teams, driving technical innovation and strategic roadmaps.",
        ],
    },
    {
        title: "Senior Managing Consultant",
        company_name: "IBM China, GBS",
        icon: meta, // Placeholder icon
        iconBg: "#a2d2ff",
        date: "5/2015 - 3/2018",
        points: [
            "Agile Transformation Leadership: Directed Agile adoption across client projects, enhancing delivery efficiency.",
            "Practice Growth: Expanded consulting practice from 85 to 360 staff in 18 months.",
            "Technology & Mobile Strategy: Developed strategies in mobile, IoT, and AI for automotive and retail sectors.",
        ],
    },
];

export const socialLinks = [
    {
        name: 'Email',
        iconUrl: contact,
        link: 'mailto:alan.youngcy@gmail.com',
    },
    {
        name: 'GitHub',
        iconUrl: github,
        link: 'https://github.com/alan-young', // Placeholder
    },
    {
        name: 'LinkedIn',
        iconUrl: linkedin,
        link: 'https://www.linkedin.com/in/alan-young', // Placeholder
    }
];

export const projects = [
    {
        iconUrl: pricewise,
        theme: 'btn-back-red',
        name: 'AliCloud Data Platform',
        description: 'Led design and deployment for a Singaporean gambling client, implementing advanced data modeling and analytics for enhanced decision-making.',
        link: '#',
    },
    {
        iconUrl: threads,
        theme: 'btn-back-green',
        name: 'Digital Human Platform',
        description: 'Developed TTS/STT and LLM-based knowledge retrieval capabilities with OpenAI, showcased at major conferences.',
        link: '#',
    },
    {
        iconUrl: car,
        theme: 'btn-back-blue',
        name: 'Blockchain Finance Solutions',
        description: 'Launched STO and syndicated loan tokens in Brunei, expanding blockchain applications in finance across Asia.',
        link: '#',
    },
    {
        iconUrl: snapgram,
        theme: 'btn-back-pink',
        name: 'GenAI Q&A Platform',
        description: 'Built a GenAI-powered governance platform for the Singapore Institute of Directors, supporting compliance for 500+ directors.',
        link: '#',
    },
    {
        iconUrl: estate,
        theme: 'btn-back-black',
        name: 'Remote Robotics via Metaverse',
        description: 'Integrated metaverse technology for remote robot operation in hazardous environments, improving operational safety.',
        link: '#',
    },
    {
        iconUrl: summiz,
        theme: 'btn-back-yellow',
        name: 'Safety Platform with Video Analytics',
        description: 'Architected a platform with 33 AI algorithms and multi-modal LLms to automate SOPs and enhance safety.',
        link: '#',
    }
];
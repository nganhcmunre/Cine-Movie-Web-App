import React from 'react'
import HeroSection from '../components/HeroSection'
import AIMovieRecommendation from '../components/AIMovieRecommendation'
import FeatueredSection from '../components/FeatueredSection'

const Home = () => {
  return (
    <>
      <HeroSection/>
      <AIMovieRecommendation/>
      <FeatueredSection/>
    </>
  )
}

export default Home